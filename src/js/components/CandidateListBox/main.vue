<template>
    <div id="CandidateListBox" ref="box" class="modal" tabindex="-1"
        role="dialog"
    >
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="fas fa-user-edit"></i>
                        編輯名單 [{{ candidateListFormat.length }}]
                    </h5>
                    <button type="button" class="close" data-dismiss="modal"
                        aria-label="Close"
                    >
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body" style="height: 60vh">
                    <div class="form-group" style="display: flex;align-items: stretch;flex-direction: column;height: 100%">
                        <div class="btn-group mb-2" role="group" aria-label="名單編輯格式">
                            <button type="button" class="btn" :class="editorMode === 'text' ? 'btn-primary' : 'btn-outline-secondary'" @click="switchEditorMode('text')">
                                文字名單
                            </button>
                            <button type="button" class="btn" :class="editorMode === 'csv' ? 'btn-primary' : 'btn-outline-secondary'" @click="switchEditorMode('csv')">
                                CSV
                            </button>
                        </div>
                        <div v-if="editorMode === 'text'" class="alert alert-primary" role="alert" style="flex: none;">
                            請一行一行條列輸入候選名單
                        </div>
                        <textarea
                            v-if="editorMode === 'text'"
                            v-model="candidateListTextarea"
                            name="candidateListTextarea"
                            class="form-control"
                            placeholder="姓名,職位"
                            style="flex: 1"
                        ></textarea>
                        <template v-else>
                            <div class="alert alert-info py-2 mb-2" role="note">
                                CSV 欄位：<code>sn,name,pos,order</code>。套用後會以檔案名單取代目前名單；同 sn 或同姓名會保留既有得獎紀錄。
                            </div>
                            <div class="mb-2">
                                <button type="button" class="btn btn-warning mr-2" @click="downloadCandidateCsv">
                                    下載 CSV
                                </button>
                                <label class="btn btn-success mb-0">
                                    上傳 CSV
                                    <input type="file" accept=".csv,text/csv" class="d-none" @change="loadCandidateCsv">
                                </label>
                            </div>
                            <div v-if="modeMessage" class="small text-warning mb-2" role="alert">{{ modeMessage }}</div>
                            <textarea
                                v-model="candidateCsvTextarea"
                                name="candidateCsvTextarea"
                                class="form-control"
                                placeholder="sn,name,pos,order&#10;,王小明,行銷部,1"
                                style="flex: 1; min-height: 120px"
                                aria-label="候選名單 CSV 內容"
                            ></textarea>
                            <div class="small mt-2" aria-live="polite">
                                <div v-if="candidateCsvValidation.errors.length" class="text-danger">
                                    <div v-for="(error, index) in candidateCsvValidation.errors" :key="index">{{ error }}</div>
                                </div>
                                <div v-else class="text-success">
                                    已辨識 {{ candidateCsvValidation.rows.length }} 位候選人
                                </div>
                                <ul v-if="candidateCsvValidation.rows.length" class="mt-1 mb-0 pl-3">
                                    <li v-for="row in candidateCsvValidation.rows.slice(0, 5)" :key="`${row.sn}-${row.order}-${row.name}`">
                                        {{ row.order }}. {{ row.name }}<span v-if="row.pos">（{{ row.pos }}）</span>
                                    </li>
                                </ul>
                            </div>
                        </template>
                    </div>
                </div>
                <div class="modal-footer">
                    <div class="col-6 text-left">
                        <button type="button" class="btn btn-warning" @click="randomSort">
                            打亂排序
                        </button>
                    </div>
                    <div class="col-6 text-right">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">
                            取消
                        </button>
                        <button type="button" class="btn btn-primary" :disabled="editorMode === 'csv' && !candidateCsvValidation.valid" @click="save">
                            {{ editorMode === 'csv' ? '套用 CSV 名單' : '儲存' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import $ from 'jquery';
import * as Papa from 'papaparse';
import { downloadFile, trackJS } from 'lib/common/util';
import { mapMutations, mapGetters } from 'vuex';

// import { mixpanel } from 'lib/common/util';

// import $ from 'jquery';
// import 'bootstrap';

// import 'app';
// import { string, jsVars, popup, trackJS, localStorage, ppPanel } from 'lib/common/util';

export default {
    components: {},
    filters: {},
    props: {},
    data(){
        return {
            candidateListTextarea: '',
            candidateCsvTextarea: '',
            editorMode: 'text',
            modeMessage: '',
        };
    },
    computed: {
        ...mapGetters([
            'config',
            'triggerOpenCandidateList',
            'candidateList',
            'candidateList_sort',
            'candidateListBySort',
        ]),
        candidateListFormat(){
            const that = this;
            const candidateList = JSON.parse(JSON.stringify(that.candidateList));
            return candidateList.filter((info) => {
                return info.del === false;
            });
        },
        candidateCsvValidation(){
            const result = Papa.parse(this.candidateCsvTextarea, {
                header: true,
                skipEmptyLines: true,
                transformHeader: header => header.trim().toLowerCase(),
            });
            const errors = [];
            const fields = result.meta.fields || [];
            if (!fields.includes('name')) errors.push('CSV 必須包含 name 欄位。');
            fields.filter(field => !['sn', 'name', 'pos', 'order'].includes(field)).forEach((field) => {
                errors.push(`CSV 欄位「${field}」不支援。`);
            });
            result.errors.forEach((error) => {
                errors.push(`第 ${error.row + 2} 列：${error.message}`);
            });
            const rows = result.data.map((row, index) => {
                const name = String(row.name || '').trim();
                const pos = String(row.pos || '').trim();
                const sn = String(row.sn || '').trim();
                const orderValue = String(row.order || '').trim();
                const order = orderValue ? Number(orderValue) : index + 1;
                if (!name) {
                    errors.push(`第 ${index + 2} 列缺少姓名。`);
                }
                if (!Number.isSafeInteger(order) || order < 1) errors.push(`第 ${index + 2} 列排序必須是正整數。`);
                if (sn && !this.candidateList.some(candidate => candidate.sn === sn)) errors.push(`第 ${index + 2} 列 sn 不屬於目前活動；新增候選人請留空。`);
                return { sn, name, pos, order };
            });
            const seenNames = new Set();
            const seenIds = new Set();
            const seenOrders = new Set();
            rows.forEach((row, index) => {
                if (row.name && seenNames.has(row.name)) {
                    errors.push(`第 ${index + 2} 列姓名「${row.name}」重複。`);
                }
                if (row.sn && seenIds.has(row.sn)) errors.push(`第 ${index + 2} 列 sn 重複。`);
                if (seenOrders.has(row.order)) errors.push(`排序 ${row.order} 重複，請使用不同的 order。`);
                if (row.name) seenNames.add(row.name);
                if (row.sn) seenIds.add(row.sn);
                seenOrders.add(row.order);
            });
            return { rows, errors, valid: errors.length === 0 };
        },
    },
    watch: {
        triggerOpenCandidateList: {
            immediate: true,
            handler(){
                const that = this;
                if (that.triggerOpenCandidateList) {
                    $(that.$refs.box).modal('show');
                } else {
                    $(that.$refs.box).modal('hide');
                }
            },
        },
    },
    created(){},
    mounted(){
        const that = this;
        $(that.$refs.box).bind('shown.bs.modal', () => {
            const candidateList = JSON.parse(JSON.stringify(that.candidateListFormat));
            let candidateListTextarea = [];
            candidateList.forEach((info) => {
                if (info.del === false) {
                    const data = [];
                    data.push(info.name);
                    if (!!info.pos) {
                        data.push(info.pos);
                    }
                    candidateListTextarea.push(data.join(','));
                }
            });
            candidateListTextarea = candidateListTextarea.join('\n');
            that.candidateListTextarea = candidateListTextarea;
            that.candidateCsvTextarea = Papa.unparse({
                fields: ['sn', 'name', 'pos', 'order'],
                quotes: true,
                data: that.candidateListBySort.map((info, index) => ({
                    sn: info.sn,
                    name: info.name,
                    pos: info.pos,
                    order: index + 1,
                })),
            });
            that.editorMode = 'text';
            trackJS.mixpanel('CandidateListOpen_click');
            trackJS.gtag('event', 'CandidateListOpen_click');
        });

        $(that.$refs.box).bind('hidden.bs.modal', () => {
            trackJS.mixpanel('CandidateListClose_click');
            trackJS.gtag('event', 'CandidateListClose_click');
        });

        if (that.triggerOpenCandidateList) {
            $(that.$refs.box).modal('show');
        } else {
            $(that.$refs.box).modal('hide');
        }
    },
    updated(){},
    methods: {
        ...mapMutations({
            setCandidateListInput: 'setCandidateListInput',
            setCandidateListRows: 'setCandidateListRows',
            setCandidateListRandomSort: 'setCandidateListRandomSort',
        }),
        save(){
            const that = this;
            let candidateCount = that.candidateListFormat.length;
            if (that.editorMode === 'csv') {
                if (!that.candidateCsvValidation.valid) return;
                that.setCandidateListRows(that.candidateCsvValidation.rows);
                candidateCount = that.candidateCsvValidation.rows.length;
            } else {
                const params = {
                    candidateListInput: JSON.parse(JSON.stringify(that.candidateListTextarea)),
                };
                that.setCandidateListInput(params);
            }
            const metrics = { candidate_count: candidateCount };
            trackJS.mixpanel('CandidateListSave_click', metrics);
            trackJS.gtag('event', 'CandidateListSave_click', metrics);
            $(that.$refs.box).modal('hide');
        },
        randomSort(){
            const that = this;
            that.setCandidateListRandomSort();
            const metrics = { candidate_count: that.candidateList_sort.length };
            trackJS.mixpanel('CandidateListRandom_click', metrics);
            trackJS.gtag('event', 'CandidateListRandom_click', metrics);
        },
        downloadCandidateCsv(){
            const data = this.candidateCsvValidation.valid
                ? this.candidateCsvValidation.rows
                : this.candidateListBySort.map((info, index) => ({ sn: info.sn, name: info.name, pos: info.pos, order: index + 1 }));
            const csv = Papa.unparse({
                fields: ['sn', 'name', 'pos', 'order'],
                quotes: true,
                data,
            });
            downloadFile(csv, 'luckydraw-candidates.csv', 'text/csv;charset=utf-8');
        },
        switchEditorMode(mode){
            this.modeMessage = '';
            if (mode === 'csv' && this.editorMode !== 'csv') {
                this.candidateCsvTextarea = Papa.unparse({
                    fields: ['sn', 'name', 'pos', 'order'],
                    quotes: true,
                    data: this.candidateListBySort.map((info, index) => ({
                        sn: info.sn,
                        name: info.name,
                        pos: info.pos,
                        order: index + 1,
                    })),
                });
            } else if (mode === 'text' && this.editorMode !== 'text') {
                if (!this.candidateCsvValidation.valid) {
                    this.modeMessage = '請先修正 CSV 格式錯誤，再切換文字名單。';
                    return;
                }
                const rows = this.candidateCsvValidation.rows;
                if (rows.some(row => row.name.includes(',') || row.pos.includes(','))) {
                    this.modeMessage = '含逗號的欄位無法轉成逐行文字，請留在 CSV 模式編輯。';
                    return;
                }
                this.candidateListTextarea = rows.map(row => [row.name, row.pos].filter(Boolean).join(',')).join('\n');
            }
            this.editorMode = mode;
        },
        async loadCandidateCsv(event){
            const [file] = event.target.files || [];
            if (!file) return;
            if (file.size > 10 * 1024 * 1024) {
                this.modeMessage = 'CSV 檔案不能大於 10 MB。';
                event.target.value = '';
                return;
            }
            this.candidateCsvTextarea = await file.text();
            this.editorMode = 'csv';
            this.modeMessage = '';
            event.target.value = '';
        },
    },
};
</script>
<style lang="scss" scoped>
#CandidateListBox {
    .modal-dialog { max-width: 760px; max-height: calc(100vh - 16px); }
    .modal-content { display: flex; flex-direction: column; max-height: calc(100vh - 16px); border: 1px solid #d8ddd5; border-radius: 3px; box-shadow: 0 14px 42px rgba(24, 39, 31, .18); }
    .modal-header, .modal-footer { flex: 0 0 auto; }
    .modal-header { padding: 16px 22px; border-bottom: 1px solid #e0e4dd; background: #fbfaf6; }
    .modal-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 22px; }
    textarea[name="candidateListTextarea"] { min-height: 42vh; border-radius: 2px; }
    .btn { border-radius: 2px; }
    .modal-footer {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        > div { flex: 0 0 auto; width: auto; max-width: none; padding: 0; }
        > div:last-child { display: flex; align-items: center; gap: 8px; }
        .btn { white-space: nowrap; }
    }
    @media (max-width: 575px) {
        .modal-dialog { margin: 8px; }
        .modal-header { padding: 10px 14px; }
        .modal-body { height: 52vh !important; padding: 10px 12px; }
        .modal-body .btn-group .btn { min-height: 32px; padding: 5px 9px; font-size: 13px; line-height: 1.25; }
        .modal-body .alert { padding: 7px 10px; margin-bottom: 8px; font-size: 13px; line-height: 1.4; }
        textarea[name="candidateListTextarea"] { min-height: 34vh; }
        textarea[name="candidateCsvTextarea"] { min-height: 28vh !important; }
        .modal-footer { flex-wrap: wrap; gap: 6px; padding: 8px 12px; }
        .modal-footer > div:first-child { flex: 0 0 auto; }
        .modal-footer > div:last-child { flex: 0 0 auto; margin-left: auto; gap: 6px; }
        .modal-footer .btn,
        .modal-body > .form-group > div .btn { min-height: 32px; flex-shrink: 0; padding: 5px 8px; font-size: 13px; line-height: 1.25; }
    }
    @media (max-width: 359px) {
        .modal-footer > div:first-child,
        .modal-footer > div:last-child {
            flex: 0 0 100%;
            width: 100%;
            margin: 0;
        }
        .modal-footer > div:last-child { justify-content: flex-end; }
    }
}
</style>
