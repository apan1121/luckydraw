<template>
    <div>
        <div id="ResultBox" ref="box" class="modal result-modal" tabindex="-1"
            role="dialog"
        >
            <div class="modal-dialog modal-lg" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-vote-yea"></i>
                            中獎名單
                        </h5>
                        <button type="button" class="close" data-dismiss="modal"
                            aria-label="Close"
                        >
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-6">
                                <div class="input-group mb-3">
                                    <div class="input-group-prepend">
                                        <span class="input-group-text">排序方式</span>
                                    </div>
                                    <select v-model="sortType" class="form-control">
                                        <option v-for="(val, key) in sortTypeOptions" :key="key" :value="key" v-text="val"></option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <template v-if="ResultList.length > 0">
                            <div class="result-table-wrap">
                            <table class="table">
                                <thead>
                                    <tr>
                                        <th style="width: 15%;">
                                            #
                                        </th>
                                        <th style="width: 30%;">
                                            姓名
                                        </th>
                                        <th>獎項</th>
                                        <th style="width: 20%;">
                                            功能
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <template v-for="resultInfo in ResultList" :key="resultInfo.sn">
                                        <template v-if="editCandidateInfo.sn === resultInfo.sn">
                                            <tr>
                                                <th scope="row">
                                                    <select v-model="editCandidateInfo.haveAward" class="form-control">
                                                        <option v-for="(luckyName, luckyValue) in luckyOption" :key="luckyValue" :value="luckyValue">
                                                            {{ luckyName }}
                                                        </option>
                                                    </select>
                                                </th>
                                                <td>
                                                    <div>{{ resultInfo.name }}</div>
                                                    <div>
                                                        <small>{{ resultInfo.pos }}</small>
                                                    </div>
                                                </td>
                                                <td>
                                                    <input v-model="editCandidateInfo.award_title" class="form-control">
                                                </td>
                                                <td>
                                                    <button class="btn btn-info" @click="save()">
                                                        <i class="fas fa-save"></i>
                                                    </button>
                                                    <button class="btn btn-warning" @click="editCandidateInfo = false">
                                                        <i class="fas fa-times"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        </template>
                                        <template v-else>
                                            <tr>
                                                <th scope="row">
                                                    {{ luckyOption[resultInfo.haveAward] }}
                                                </th>
                                                <td>
                                                    <div>{{ resultInfo.name }}</div>
                                                    <div>
                                                        <small>{{ resultInfo.pos }}</small>
                                                    </div>
                                                </td>
                                                <td>{{ !!resultInfo.award_title ? resultInfo.award_title : '--' }}</td>
                                                <td>
                                                    <button class="btn btn-success" @click="openEdit(resultInfo)">
                                                        <i class="fas fa-edit"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        </template>
                                    </template>
                                </tbody>
                            </table>
                            </div>
                            <google-support></google-support>
                        </template>
                        <h4 v-else class="text-center p-3">
                            無任何可下載的內容
                        </h4>
                    </div>
                    <div class="modal-footer">
                        <div class="col-6 text-left">
                        </div>
                        <div class="col-6 text-right">
                            <button type="button"
                                class="btn btn-primary download-btn"
                                :disabled="ResultList.length === 0"
                                @click="download"
                            >
                                下載
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import $ from 'jquery';
import { defineAsyncComponent } from 'vue';
import * as Papa from 'papaparse';
import { mapActions, mapMutations, mapGetters } from 'vuex';
import { trackJS } from 'lib/common/util';

// import $ from 'jquery';
// import 'bootstrap';

// import 'app';
// import { string, jsVars, popup, trackJS, localStorage, ppPanel } from 'lib/common/util';

export default {
    components: {
        GoogleSupport: defineAsyncComponent(() => import('components/GoogleSupport/main.vue')),
    },
    filters: {},
    props: {},
    data(){
        return {
            luckyOption: {
                false: '未中獎',
                true: '中獎',
            },
            editCandidateInfo: false,

            sortType: 'candidateIndex',
            sortTypeOptions: {
                prizeIndex: '獎項順序',
                candidateIndex: '候選名單順序',
            },
        };
    },
    computed: {
        ...mapGetters([
            'config',
            'triggerOpenResult',
            'candidateList',
            'prizeList',
            'prizeMapping',
        ]),
        ResultList(){
            const sortedByPrize = this.sortType === 'prizeIndex';
            return this.candidateList
                .filter(candidate => candidate.del === false)
                .map((candidate) => {
                    const prizes = candidate.award.map(id => this.prizeMapping[id]).filter(Boolean);
                    return {
                        ...candidate,
                        award_title: prizes.map(prize => prize.title).join(','),
                        haveAward: prizes.length > 0,
                        award_index: prizes.at(-1)?.index ?? 0,
                    };
                })
                .sort((a, b) => (
                    Number(b.haveAward) - Number(a.haveAward)
                    || (sortedByPrize ? a.award_index - b.award_index : 0)
                ));
        },
    },
    watch: {
        triggerOpenResult(){
            const that = this;
            if (that.triggerOpenResult) {
                $(that.$refs.box).modal('show');
            } else {
                $(that.$refs.box).modal('hide');
            }
        },
    },
    created(){},
    mounted(){
        const that = this;
        $(that.$refs.box).bind('shown.bs.modal', () => {
            trackJS.mixpanel('ResultOpen_click');
            trackJS.gtag('event', 'ResultOpen_click');
        });

        $(that.$refs.box).bind('hidden.bs.modal', () => {
            trackJS.mixpanel('ResultClose_click');
            trackJS.gtag('event', 'ResultClose_click');
        });

        if (that.triggerOpenResult) {
            $(that.$refs.box).modal('show');
        } else {
            $(that.$refs.box).modal('hide');
        }
    },
    updated(){},
    methods: {
        ...mapActions({}),
        ...mapMutations({
            setCandidateInfo: 'setCandidateInfo',
        }),
        openEdit(candidateInfo){
            trackJS.mixpanel('ResultEdit_click');
            trackJS.gtag('event', 'ResultEdit_click');
            this.editCandidateInfo = { ...candidateInfo, haveAward: String(candidateInfo.haveAward) };
        },
        save(){
            const that = this;
            const prizeList = JSON.parse(JSON.stringify(that.prizeList));
            const prizeListTitle = {};
            prizeList.forEach((item) => {
                prizeListTitle[item.title] = item;
            });

            const award = [];
            if (that.editCandidateInfo.haveAward === 'true') {
                const award_titles = that.editCandidateInfo.award_title.split(',');
                award_titles.forEach((award_title) => {
                    award_title = award_title.trim();
                    if (!!prizeListTitle[award_title] && 1) {
                        award.push(prizeListTitle[award_title].prize_sn);
                    }
                });
            }

            const params = {
                sn: that.editCandidateInfo.sn,
                name: that.editCandidateInfo.name,
                pos: that.editCandidateInfo.pos,
                award,
                del: that.editCandidateInfo.del,
            };
            that.setCandidateInfo(params);
            that.editCandidateInfo = false;
            trackJS.mixpanel('ResultEditSave_click');
            trackJS.gtag('event', 'ResultEditSave_click');
        },
        download(){
            const csv = Papa.unparse(this.ResultList, {
                header: true,
                columns: ['name', 'pos', 'award_title'],
            });
            const link = document.createElement('a');
            link.style.display = 'none';
            link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
            link.download = `${this.config.webTitle}中獎名單.csv`;

            document.body.appendChild(link); // Required for Firefox.
            link.click();
            link.remove();

            const metrics = {
                row_count: this.ResultList.length,
                winner_count: this.ResultList.filter(row => row.haveAward).length,
            };
            trackJS.mixpanel('ResultDownload_click', metrics);
            trackJS.gtag('event', 'ResultDownload_click', metrics);
        },
    },
};
</script>
<style lang="scss" scoped>
#ResultBox {
    .modal-dialog { width: min(960px, calc(100vw - 16px)); max-width: none; max-height: calc(100vh - 16px); margin: 8px auto; }
    .modal-content { display: flex; flex-direction: column; max-height: calc(100vh - 16px); border-radius: 3px; }
    .modal-header, .modal-footer { flex: 0 0 auto; }
    .modal-body { flex: 1 1 auto; min-height: 0; overflow: auto; }
    .result-table-wrap { max-width: 100%; overflow-x: auto; }
    .modal-footer { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
    .btn { white-space: nowrap; border-radius: 2px; }
}
</style>
