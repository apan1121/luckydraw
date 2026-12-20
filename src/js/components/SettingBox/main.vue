<template>
    <div
        id="SettingBox"
        ref="box"
        class="modal"
        tabindex="-1"
        role="dialog"
        data-backdrop="static"
        data-keyboard="false"
    >
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="fas fa-cog"></i>
                        設定
                    </h5>
                </div>
                <div class="modal-body">
                    <form>
                        <div class="form-group">
                            <label for="webTitle">網站標題</label>
                            <input v-model="input.webTitle"
                                type="text"
                                class="form-control"
                                name="webTitle"
                                placeholder="LuckyDraw"
                                autocomplete="off"
                            >
                        </div>
                        <div class="form-group">
                            <label for="backgroundImg" style="display: flex;">
                                背景圖片
                            </label>
                            <div class="input-group mb-3">
                                <input v-model="input.backgroundImg"
                                    type="text"
                                    class="form-control"
                                    name="backgroundImg"
                                    placeholder="請輸入圖片網址"
                                    autocomplete="off"
                                >
                                <div class="input-group-append">
                                    <span class="input-group-text" style="cursor: pointer" @click="getBgImg">
                                        <i :class="diceArr[diceFocus]"></i>
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="backgroundOpacity" style="display: flex;">
                                背景透明度
                            </label>
                            <input
                                v-model.number="input.backgroundOpacity"
                                type="number"
                                class="form-control"
                                name="backgroundOpacity"
                                min="0" max="1" step="0.1"
                                autocomplete="off"
                            >
                        </div>

                        <section class="color-studio" aria-labelledby="color-studio-title">
                            <div class="color-studio-heading">
                                <span class="color-studio-kicker">MAKE IT YOURS</span>
                                <h5 id="color-studio-title">畫面配色</h5>
                                <p>挑一組主題，再用色盤或 HEX 色碼微調每個顏色。</p>
                            </div>
                            <div class="color-theme-presets" role="group" aria-label="快速套用配色主題">
                                <button
                                    v-for="theme in visibleColorThemes"
                                    :key="theme.name"
                                    type="button"
                                    class="color-theme-button"
                                    @click="applyColorTheme(theme)"
                                >
                                    <span class="color-theme-swatches" aria-hidden="true">
                                        <i v-for="color in theme.swatches" :key="color" :style="{ backgroundColor: color }"></i>
                                    </span>
                                    {{ theme.name }}
                                </button>
                            </div>
                            <div class="color-studio-preview" aria-label="配色即時預覽">
                                <div class="color-preview-header" :style="{ backgroundColor: input.headerColor }">
                                    <span>{{ input.webTitle || 'Lucky Draw' }}</span>
                                    <span>活動預覽</span>
                                </div>
                                <div class="color-preview-cards">
                                    <div class="color-preview-card" :style="{ backgroundColor: input.defaultColor }">
                                        <span>待抽</span><strong>林小春</strong>
                                    </div>
                                    <div class="color-preview-card is-focused" :style="{ backgroundColor: input.focusColor }">
                                        <span>抽選中</span><strong>陳以安</strong>
                                    </div>
                                    <div class="color-preview-card is-done" :style="{ backgroundColor: input.doneColor }">
                                        <span>已得獎</span><strong>王子晴</strong>
                                    </div>
                                </div>
                            </div>
                            <div class="color-studio-fields">
                                <div class="color-field">
                                    <label for="headerColorHex">導覽列</label>
                                    <div class="color-field-control">
                                        <input
                                            :value="pickerColor(input.headerColor)"
                                            type="color"
                                            aria-label="選擇導覽列顏色"
                                            @input="input.headerColor = $event.target.value"
                                        >
                                        <input id="headerColorHex" v-model="input.headerColor" type="text" class="form-control" name="headerColor" autocomplete="off" spellcheck="false">
                                    </div>
                                </div>
                                <div class="color-field">
                                    <label for="defaultColorHex">候選人待抽</label>
                                    <div class="color-field-control">
                                        <input
                                            :value="pickerColor(input.defaultColor)"
                                            type="color"
                                            aria-label="選擇待抽候選人顏色"
                                            @input="input.defaultColor = $event.target.value"
                                        >
                                        <input id="defaultColorHex" v-model="input.defaultColor" type="text" class="form-control" name="defaultColor" autocomplete="off" spellcheck="false">
                                    </div>
                                </div>
                                <div class="color-field">
                                    <label for="focusColorHex">正在抽選</label>
                                    <div class="color-field-control">
                                        <input
                                            :value="pickerColor(input.focusColor)"
                                            type="color"
                                            aria-label="選擇抽選中顏色"
                                            @input="input.focusColor = $event.target.value"
                                        >
                                        <input id="focusColorHex" v-model="input.focusColor" type="text" class="form-control" name="focusColor" autocomplete="off" spellcheck="false">
                                    </div>
                                </div>
                                <div class="color-field">
                                    <label for="doneColorHex">已抽出得獎</label>
                                    <div class="color-field-control">
                                        <input
                                            :value="pickerColor(input.doneColor)"
                                            type="color"
                                            aria-label="選擇得獎者顏色"
                                            @input="input.doneColor = $event.target.value"
                                        >
                                        <input id="doneColorHex" v-model="input.doneColor" type="text" class="form-control" name="doneColor" autocomplete="off" spellcheck="false">
                                    </div>
                                </div>
                            </div>
                            <p class="color-studio-footnote mb-0">變更會即時預覽；按下儲存後套用至活動畫面。</p>
                        </section>

                        <google-support></google-support>

                        <div class="box-setting" rel="boxSize">
                            <div class="form-group">
                                <label for="boxWidth">區塊寬度 [{{ input.boxWidth }} px]</label>
                                <input v-model.number="input.boxWidth" type="range" class="form-control"
                                    min="100" max="200" name="boxWidth"
                                >
                            </div>
                            <div class="form-group">
                                <label for="boxHeight">區塊高度 [{{ input.boxHeight }} px]</label>
                                <input v-model.number="input.boxHeight" type="range" class="form-control"
                                    min="50" max="100" name="boxHeight"
                                >
                            </div>
                            <div class="form-group">
                                <label for="boxMH">區塊左右間距 [{{ input.boxMH }} px]</label>
                                <input v-model.number="input.boxMH" type="range" class="form-control"
                                    min="1" max="30" name="boxMH"
                                >
                            </div>
                            <div class="form-group">
                                <label for="boxMV">區塊上下間距 [{{ input.boxMV }} px]</label>
                                <input v-model.number="input.boxMV" type="range" class="form-control"
                                    min="1" max="30" name="boxMV"
                                >
                            </div>
                        </div>
                        <div class="box-setting" rel="fontSize">
                            <div class="form-group">
                                <label for="titleSize">標題大小 [{{ input.titleSize }} px]</label>
                                <input v-model.number="input.titleSize" type="range" class="form-control"
                                    min="15" max="25" name="titleSize"
                                >
                            </div>
                            <div class="form-group">
                                <label for="subtitleSize">副標題大小 [{{ input.subtitleSize }} px]</label>
                                <input v-model="input.subtitleSize" type="range" class="form-control"
                                    min="15" max="25" name="subtitleSize"
                                >
                            </div>
                        </div>
                        <hr />
                        <div class="form-group">
                            <label for="defaultRunTime">亂數跳動次數 [{{ input.defaultRunTime }} 次]</label>
                            <input v-model.number="input.defaultRunTime" type="range" class="form-control"
                                min="10" max="100"
                            >
                        </div>
                        <hr />
                        <section class="activity-backup border rounded p-3 mb-3">
                            <h5>整場活動備份（JSON）</h5>
                            <p class="small text-muted mb-2">包含活動設定、候選名單、排序、獎項和得獎紀錄，可用來搬移或還原整場活動。</p>
                            <button type="button" class="btn btn-warning mr-2 mb-2" @click="downloadActivityJson">
                                匯出活動 JSON
                            </button>
                            <label class="btn btn-success mb-2">
                                匯入活動 JSON
                                <input type="file" accept=".json,application/json" class="d-none" @change="loadActivityJson">
                            </label>
                            <div v-if="activityImportError" class="alert alert-danger py-2 mb-2" role="alert">
                                {{ activityImportError }}
                            </div>
                            <div v-if="activityImportPreview" class="alert alert-info mb-0" role="status">
                                <div><strong>備份內容預覽</strong></div>
                                <div>活動：{{ activityImportPreview.title }}</div>
                                <div>候選人：{{ activityImportPreview.candidateCount }} 位；獎項：{{ activityImportPreview.prizeCount }} 項；得獎紀錄：{{ activityImportPreview.awardCount }} 筆</div>
                                <div class="small mt-1">確認後會覆蓋目前活動的設定、名單、獎項與得獎結果。</div>
                                <div class="mt-2">
                                    <button type="button" class="btn btn-secondary btn-sm mr-2" @click="cancelActivityImport">取消</button>
                                    <button type="button" class="btn btn-danger btn-sm" @click="applyActivityImport">確認覆蓋目前活動</button>
                                </div>
                            </div>
                        </section>
                        <div class="row">
                            <div class="col-12">
                                <h4>贊助一杯咖啡</h4>
                            </div>
                            <div class="col-12">
                                <a href="https://www.buymeacoffee.com/apan1121" target="_blank" @click="donateAct">
                                    <div class="donate-image">
                                        <img width="100%" src="/img/buymeacoffee.jpeg">
                                    </div>
                                </a>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer settings-footer">
                    <div class="settings-footer-danger">
                        <button type="button"
                            class="btn btn-outline-danger clearAllBtn"
                            @click="clear"
                        >
                            清除所有資料
                        </button>
                    </div>
                    <div class="settings-footer-actions">
                        <button type="button"
                            class="btn btn-light"
                            @click="cancel"
                        >
                            回復
                        </button>
                        <button type="button"
                            class="btn btn-primary settings-save-button"
                            @click="save"
                        >
                            儲存
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import $ from 'jquery';
import { defineAsyncComponent } from 'vue';
import { mapActions, mapMutations, mapGetters } from 'vuex';
import { downloadFile, popup, string, trackJS } from 'lib/common/util';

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
            input: {
                webTitle: '',
                headerColor: '#343a40',
                backgroundImg: '',
                backgroundOpacity: 0.5,
                boxWidth: 0,
                boxHeight: 0,
                boxMH: 3,
                boxMV: 3,
                titleSize: 0,
                subtitleSize: 0,
                defaultColor: '#FFF',
                focusColor: '#FFC',
                doneColor: '#FCC',
                defaultRunTime: 0,
            },
            activityImportPreview: null,
            activityImportError: '',
            visibleColorThemes: [],
            colorThemes: [
                {
                    name: '森林晚宴',
                    swatches: ['#173B32', '#F8F2E5', '#F0B45C', '#C7D8CB'],
                    values: { headerColor: '#173B32', defaultColor: '#F8F2E5', focusColor: '#F0B45C', doneColor: '#C7D8CB' },
                },
                {
                    name: '珊瑚派對',
                    swatches: ['#5A2F34', '#FFF1E5', '#F0A170', '#D7BCC3'],
                    values: { headerColor: '#5A2F34', defaultColor: '#FFF1E5', focusColor: '#F0A170', doneColor: '#D7BCC3' },
                },
                {
                    name: '海岸薄荷',
                    swatches: ['#173E52', '#EAF4EF', '#82CABB', '#C6D8D1'],
                    values: { headerColor: '#173E52', defaultColor: '#EAF4EF', focusColor: '#82CABB', doneColor: '#C6D8D1' },
                },
                { name: '日落陶土', swatches: ['#783F32', '#FFF2E3', '#E59A62', '#D6C2A5'], values: { headerColor: '#783F32', defaultColor: '#FFF2E3', focusColor: '#E59A62', doneColor: '#D6C2A5' } },
                { name: '午夜書房', swatches: ['#28334A', '#F1EEE7', '#D0A75C', '#B6C4D1'], values: { headerColor: '#28334A', defaultColor: '#F1EEE7', focusColor: '#D0A75C', doneColor: '#B6C4D1' } },
                { name: '櫻花茶席', swatches: ['#704858', '#FFF4F2', '#E9A6B3', '#C9D7C2'], values: { headerColor: '#704858', defaultColor: '#FFF4F2', focusColor: '#E9A6B3', doneColor: '#C9D7C2' } },
                { name: '山嵐青松', swatches: ['#34514B', '#F0F1E8', '#B9C58A', '#D3B67B'], values: { headerColor: '#34514B', defaultColor: '#F0F1E8', focusColor: '#B9C58A', doneColor: '#D3B67B' } },
                { name: '藍莓奶霜', swatches: ['#42466A', '#F6F3F8', '#A7A5D6', '#D5B9D0'], values: { headerColor: '#42466A', defaultColor: '#F6F3F8', focusColor: '#A7A5D6', doneColor: '#D5B9D0' } },
                { name: '檸檬花園', swatches: ['#4C5B32', '#F8F5D9', '#E9D76A', '#BCD0A2'], values: { headerColor: '#4C5B32', defaultColor: '#F8F5D9', focusColor: '#E9D76A', doneColor: '#BCD0A2' } },
                { name: '復古唱片', swatches: ['#3F3837', '#F4EBDD', '#C57C55', '#9FAAA1'], values: { headerColor: '#3F3837', defaultColor: '#F4EBDD', focusColor: '#C57C55', doneColor: '#9FAAA1' } },
                { name: '晴空海鹽', swatches: ['#27627A', '#EFF8F8', '#86C9D1', '#D6B977'], values: { headerColor: '#27627A', defaultColor: '#EFF8F8', focusColor: '#86C9D1', doneColor: '#D6B977' } },
                { name: '葡萄藤影', swatches: ['#4C3E55', '#F6F0E8', '#C2A1BA', '#C6C9A5'], values: { headerColor: '#4C3E55', defaultColor: '#F6F0E8', focusColor: '#C2A1BA', doneColor: '#C6C9A5' } },
                { name: '楓糖早晨', swatches: ['#654532', '#FFF5E8', '#E1A448', '#D4BFB0'], values: { headerColor: '#654532', defaultColor: '#FFF5E8', focusColor: '#E1A448', doneColor: '#D4BFB0' } },
                { name: '極地微光', swatches: ['#314B5A', '#F1F6F5', '#9EC4C9', '#D8C9A8'], values: { headerColor: '#314B5A', defaultColor: '#F1F6F5', focusColor: '#9EC4C9', doneColor: '#D8C9A8' } },
                { name: '玫瑰石英', swatches: ['#674752', '#FFF4F1', '#D98F9D', '#C7B8A2'], values: { headerColor: '#674752', defaultColor: '#FFF4F1', focusColor: '#D98F9D', doneColor: '#C7B8A2' } },
                { name: '竹影青瓷', swatches: ['#31534D', '#F2F3E9', '#9CBBAA', '#D5C78C'], values: { headerColor: '#31534D', defaultColor: '#F2F3E9', focusColor: '#9CBBAA', doneColor: '#D5C78C' } },
                { name: '杏桃氣泡', swatches: ['#8A4D3B', '#FFF5EA', '#F0AD83', '#D8C99C'], values: { headerColor: '#8A4D3B', defaultColor: '#FFF5EA', focusColor: '#F0AD83', doneColor: '#D8C99C' } },
                { name: '深海珊瑚', swatches: ['#214A5A', '#EFF3EE', '#E18D75', '#9BC2B4'], values: { headerColor: '#214A5A', defaultColor: '#EFF3EE', focusColor: '#E18D75', doneColor: '#9BC2B4' } },
                { name: '紫藤月色', swatches: ['#514667', '#F7F3F1', '#B6A1CE', '#D6BE9D'], values: { headerColor: '#514667', defaultColor: '#F7F3F1', focusColor: '#B6A1CE', doneColor: '#D6BE9D' } },
                { name: '金穗麥田', swatches: ['#665228', '#FBF5E7', '#D7B450', '#AFC091'], values: { headerColor: '#665228', defaultColor: '#FBF5E7', focusColor: '#D7B450', doneColor: '#AFC091' } },
                { name: '薄荷檸檬', swatches: ['#28544A', '#F1F8E9', '#B6D67A', '#8BC8B0'], values: { headerColor: '#28544A', defaultColor: '#F1F8E9', focusColor: '#B6D67A', doneColor: '#8BC8B0' } },
                { name: '磚紅奶油', swatches: ['#793E3B', '#FFF3E0', '#D89565', '#C6B7A0'], values: { headerColor: '#793E3B', defaultColor: '#FFF3E0', focusColor: '#D89565', doneColor: '#C6B7A0' } },
            ],
            orgInput: {
                webTitle: '',
                headerColor: '#343a40',
                backgroundImg: '',
                backgroundOpacity: 0.5,
                boxWidth: 0,
                boxHeight: 0,
                boxMH: 3,
                boxMV: 3,
                titleSize: 0,
                subtitleSize: 0,
                defaultColor: '#FFF',
                focusColor: '#FFC',
                doneColor: '#FCC',
                defaultRunTime: 0,
            },
            diceArr: [
                'fas fa-dice-one',
                'fas fa-dice-two',
                'fas fa-dice-three',
                'fas fa-dice-four',
                'fas fa-dice-five',
                'fas fa-dice-six',
            ],
            diceFocus: 2,
        };
    },
    computed: {
        ...mapGetters([
            'config',
            'triggerOpenSetting',
            'randomBgImg',
            'defaultConfig',
            'luckyDrawFocusKey',
            'candidateList',
            'candidateList_sort',
            'prizeList',
            'prizeListAll',
        ]),
    },
    watch: {
        triggerOpenSetting: {
            immediate: true,
            handler(){
                const that = this;
                if (this.triggerOpenSetting) {
                    this.visibleColorThemes = this.pickColorThemes(3);
                    $(that.$refs.box).modal('show');
                } else {
                    $(that.$refs.box).modal('hide');
                }
            },
        },
        input: {
            deep: true,
            handler(val, oldVal){
                const that = this;
                const params = {
                    config: that.input,
                };
                that.setConfig(params);

                clearTimeout(that.mixpanelTrackerTimer);
                that.mixpanelTrackerTimer = setTimeout(() => {
                    trackJS.mixpanel('SettingTry_click');
                    trackJS.gtag('event', 'SettingTry_click');
                }, 2000);
            },
        },
    },
    created(){},
    mounted(){
        const that = this;
        $(that.$refs.box).bind('shown.bs.modal', () => {
            const config = JSON.parse(JSON.stringify(that.config));
            that.input = { ...that.input, ...config };
            that.orgInput = { ...that.orgInput, ...config };

            trackJS.mixpanel('SettingOpen_click');
            trackJS.gtag('event', 'SettingOpen_click');
        });


        $(that.$refs.box).bind('hidden.bs.modal', () => {
            trackJS.mixpanel('SettingClose_click');
            trackJS.gtag('event', 'SettingClose_click');
        });
        $(that.$refs.box).modal('show');
    },
    updated(){
    },
    unmounted(){
        const that = this;
    },
    methods: {
        ...mapMutations({
            setConfig: 'setConfig',
            clearAllData: 'clearAllData',
            replaceCurrentActivity: 'replaceCurrentActivity',
            saveToLocalStorage: 'saveToLocalStorage',
        }),
        pickerColor(color){
            const value = String(color || '').trim();
            if (/^#[\da-f]{6}$/i.test(value)) return value;
            if (/^#[\da-f]{3}$/i.test(value)) {
                return `#${value.slice(1).split('').map(char => char + char).join('')}`;
            }
            if (/^#[\da-f]{8}$/i.test(value)) return value.slice(0, 7);
            return '#ffffff';
        },
        pickColorThemes(count){
            const themes = this.colorThemes.slice();
            for (let index = themes.length - 1; index > 0; index -= 1) {
                const swapIndex = Math.floor(Math.random() * (index + 1));
                [themes[index], themes[swapIndex]] = [themes[swapIndex], themes[index]];
            }
            return themes.slice(0, count);
        },
        applyColorTheme(theme){
            this.input = { ...this.input, ...theme.values };
        },
        clear(){
            const that = this;
            popup.warning({
                html: '您確定要清除所有的資料嗎？',
            }, () => {
                that.clearAllData();
                trackJS.mixpanel('SettingClearAll_click');
                trackJS.gtag('event', 'SettingClearAll_click');
                $(that.$refs.box).modal('hide');
            }, () => {

            });
        },
        cancel(){
            const that = this;
            const params = {
                config: that.orgInput,
            };
            that.setConfig(params);
            trackJS.mixpanel('SettingCancel_click');
            trackJS.gtag('event', 'SettingCancel_click');
            $(that.$refs.box).modal('hide');
        },
        save(){
            const that = this;
            const params = {
                config: that.input,
            };
            trackJS.mixpanel('SettingSave_click');
            trackJS.gtag('event', 'SettingSave_click');
            $(that.$refs.box).modal('hide');
        },
        getBgImg(){
            const that = this;
            const randomBgImg = that.randomBgImg.split(',');

            const getRandomBgImg = () => {
                const index = string.randRange(0, randomBgImg.length - 1);
                const name = randomBgImg.splice(index, 1);
                return name[0];
            };

            const input = JSON.parse(JSON.stringify(that.input));
            input.backgroundImg = getRandomBgImg();
            that.input = input;
            that.diceFocus = string.randRange(0, that.diceArr.length - 1);
        },
        donateAct(){
            trackJS.gtag('event', 'donate_click', {
            });
            trackJS.mixpanel('donate_click', {
            });
        },
        downloadActivityJson(){
            const activity = {
                config: JSON.parse(JSON.stringify(this.config)),
                candidateList: JSON.parse(JSON.stringify(this.candidateList)),
                candidateList_sort: JSON.parse(JSON.stringify(this.candidateList_sort)),
                prizeList: JSON.parse(JSON.stringify(this.prizeListAll)),
            };
            const backup = {
                format: 'luckydraw-activity',
                version: 1,
                exportedAt: new Date().toISOString(),
                activity,
            };
            const safeTitle = String(this.config.webTitle || 'luckydraw')
                .replace(/[\\/:*?"<>|]/g, '-')
                .trim() || 'luckydraw';
            downloadFile(JSON.stringify(backup, null, 2), `${safeTitle}.json`, 'application/json;charset=utf-8');
            trackJS.mixpanel('ActivityJSONExport_click', {
                candidate_count: activity.candidateList.filter(candidate => candidate.del === false).length,
                prize_count: activity.prizeList.length,
            });
            trackJS.gtag('event', 'ActivityJSONExport_click', {
                candidate_count: activity.candidateList.filter(candidate => candidate.del === false).length,
                prize_count: activity.prizeList.length,
            });
        },
        async loadActivityJson(event){
            const [file] = event.target.files || [];
            if (!file) return;
            this.activityImportError = '';
            this.activityImportPreview = null;
            try {
                if (file.size > 10 * 1024 * 1024) throw new Error('JSON 檔案不能大於 10 MB。');
                const backup = JSON.parse(await file.text());
                if (backup.format !== 'luckydraw-activity' || backup.version !== 1) {
                    throw new Error('檔案格式或版本不支援，請使用 LuckyDraw 匯出的活動 JSON。');
                }
                const { activity } = backup;
                if (!activity || typeof activity !== 'object' || Array.isArray(activity)
                    || !activity.config || typeof activity.config !== 'object'
                    || !Array.isArray(activity.candidateList)
                    || !Array.isArray(activity.candidateList_sort)
                    || !Array.isArray(activity.prizeList)) {
                    throw new Error('JSON 缺少活動設定、候選名單、排序或獎項資料。');
                }

                const candidateIds = new Set();
                activity.candidateList.forEach((candidate, index) => {
                    if (!candidate || typeof candidate.sn !== 'string' || !candidate.sn
                        || typeof candidate.name !== 'string' || !candidate.name.trim()
                        || !Array.isArray(candidate.award)
                        || (candidate.del !== undefined && typeof candidate.del !== 'boolean')) {
                        throw new Error(`第 ${index + 1} 位候選人資料格式錯誤。`);
                    }
                    if (candidateIds.has(candidate.sn)) throw new Error(`候選人識別碼 ${candidate.sn} 重複。`);
                    candidateIds.add(candidate.sn);
                });
                const prizeIds = new Set();
                activity.prizeList.forEach((prize, index) => {
                    if (!prize || typeof prize.prize_sn !== 'string' || !prize.prize_sn
                        || typeof prize.title !== 'string' || !prize.title.trim()
                        || !Number.isSafeInteger(Number(prize.amount)) || Number(prize.amount) < 1
                        || (prize.del !== undefined && typeof prize.del !== 'boolean')) {
                        throw new Error(`第 ${index + 1} 個獎項資料格式錯誤。`);
                    }
                    if (prizeIds.has(prize.prize_sn)) throw new Error(`獎項識別碼 ${prize.prize_sn} 重複。`);
                    prizeIds.add(prize.prize_sn);
                });
                activity.candidateList.forEach((candidate) => {
                    if (candidate.award.some(id => typeof id !== 'string' || !prizeIds.has(id))) {
                        throw new Error(`候選人「${candidate.name}」的得獎紀錄指向不存在的獎項。`);
                    }
                });

                const candidateList = activity.candidateList.map(candidate => ({
                    ...candidate,
                    pos: String(candidate.pos || ''),
                    award: candidate.award.slice(),
                    del: candidate.del === true,
                }));
                const prizeList = activity.prizeList.map(prize => ({
                    ...prize,
                    amount: Number(prize.amount),
                    del: prize.del === true,
                }));
                const sortedIds = activity.candidateList_sort.filter((id, index, list) => (
                    candidateIds.has(id)
                    && candidateList.find(candidate => candidate.sn === id)?.del === false
                    && list.indexOf(id) === index
                ));
                candidateList.filter(candidate => candidate.del === false).forEach((candidate) => {
                    if (!sortedIds.includes(candidate.sn)) sortedIds.push(candidate.sn);
                });
                const activePrizeIds = new Set(prizeList.filter(prize => prize.del === false).map(prize => prize.prize_sn));
                const normalizedActivity = {
                    config: { ...this.defaultConfig, ...activity.config, isTutorial: false },
                    candidateList,
                    candidateList_sort: sortedIds,
                    prizeList,
                };
                this.activityImportPreview = {
                    activity: normalizedActivity,
                    title: normalizedActivity.config.webTitle || '未命名活動',
                    candidateCount: candidateList.filter(candidate => candidate.del === false).length,
                    prizeCount: prizeList.filter(prize => prize.del === false).length,
                    awardCount: candidateList.filter(candidate => candidate.del === false).reduce((count, candidate) => count + candidate.award.filter(id => activePrizeIds.has(id)).length, 0),
                };
            } catch (error) {
                this.activityImportError = error instanceof SyntaxError
                    ? 'JSON 無法解析，請確認檔案內容。'
                    : error.message;
            }
            event.target.value = '';
        },
        cancelActivityImport(){
            this.activityImportPreview = null;
            this.activityImportError = '';
        },
        applyActivityImport(){
            if (!this.activityImportPreview) return;
            const activity = this.activityImportPreview.activity;
            this.replaceCurrentActivity(activity);
            this.input = { ...this.input, ...activity.config };
            this.orgInput = { ...this.orgInput, ...activity.config };
            this.saveToLocalStorage();
            trackJS.mixpanel('ActivityJSONImport_click', {
                candidate_count: this.activityImportPreview.candidateCount,
                prize_count: this.activityImportPreview.prizeCount,
            });
            trackJS.gtag('event', 'ActivityJSONImport_click', {
                candidate_count: this.activityImportPreview.candidateCount,
                prize_count: this.activityImportPreview.prizeCount,
            });
            this.cancelActivityImport();
        },
    },
};
</script>
<style lang="scss" scoped>
#SettingBox {
    .modal-dialog {
        width: min(760px, calc(100vw - 24px));
        max-width: none;
        margin: 12px auto;
        height: calc(100vh - 24px);
    }

    .modal-content {
        display: flex;
        flex-direction: column;
        height: 100%;
        border: 1px solid #d8ddd5;
        border-radius: 3px;
        background: #fff;
        box-shadow: 0 16px 48px rgba(24, 39, 31, .2);
    }

    .modal-header {
        flex: 0 0 auto;
        padding: 16px 22px;
        border-bottom: 1px solid #e0e4dd;
        background: #fbfaf6;
    }

    .modal-body {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        padding: 22px;
        overscroll-behavior: contain;
    }
}

.color-studio {
    margin: 0 0 24px;
    padding: 20px;
    border: 1px solid #dce3d9;
    border-radius: 2px;
    background: #faf8f1;
    box-shadow: 0 8px 24px rgba(25, 52, 43, 0.06);

    .color-studio-heading {
        margin-bottom: 15px;

        .color-studio-kicker {
            display: block;
            margin-bottom: 5px;
            color: #a86831;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 0.14em;
        }

        h5 {
            margin: 0 0 5px;
            color: #193d34;
            font-size: 18px;
            font-weight: 800;
        }

        p {
            margin: 0;
            color: #65736b;
            font-size: 13px;
        }
    }

    .color-theme-presets {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 15px;
    }

    .color-theme-button {
        display: flex;
        align-items: center;
        flex-direction: column;
        justify-content: center;
        gap: 7px;
        min-height: 66px;
        padding: 9px 6px;
        border: 1px solid #dce3d9;
        border-radius: 2px;
        background: #fffdf8;
        color: #344d43;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: border-color 160ms ease, transform 160ms ease, box-shadow 160ms ease;

        &:hover {
            transform: translateY(-2px);
            border-color: #91aa96;
            box-shadow: 0 5px 12px rgba(25, 52, 43, 0.1);
        }

        &:focus-visible {
            outline: 3px solid #e5a545;
            outline-offset: 2px;
        }

        .color-theme-swatches {
            display: flex;
            overflow: hidden;
            width: 70px;
            height: 17px;
            border: 1px solid rgba(20, 40, 32, 0.12);
            border-radius: 2px;

            i {
                flex: 1;
            }
        }
    }

    .color-studio-preview {
        overflow: hidden;
        margin-bottom: 16px;
        padding: 0 12px 12px;
        border: 1px solid #d9e1d6;
        border-radius: 2px;
        background: #f0eee5;

        .color-preview-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin: 0 -12px 12px;
            padding: 10px 13px;
            color: #fff;
            font-size: 12px;
            font-weight: 700;

            span:last-child {
                opacity: 0.72;
                font-size: 10px;
                font-weight: 500;
            }
        }

        .color-preview-cards {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 8px;
        }

        .color-preview-card {
            display: flex;
            overflow: hidden;
            align-items: flex-start;
            flex-direction: column;
            justify-content: center;
            min-height: 60px;
            padding: 8px;
            border: 1px solid rgba(35, 55, 43, 0.11);
            border-radius: 2px;
            color: #23392f;
            box-shadow: 0 2px 5px rgba(28, 43, 34, 0.08);

            span {
                margin-bottom: 3px;
                color: inherit;
                opacity: 0.68;
                font-size: 9px;
            }

            strong {
                overflow: hidden;
                max-width: 100%;
                font-size: 12px;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
        }
    }

    .color-studio-fields {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }

    .color-field {
        min-width: 0;

        > label {
            display: block;
            margin-bottom: 6px;
            color: #344d43;
            font-size: 12px;
            font-weight: 700;
        }

        .color-field-control {
            display: flex;
            gap: 7px;
            align-items: center;

            input[type='color'] {
                flex: none;
                width: 42px;
                height: 38px;
                padding: 3px;
                border: 1px solid #cfd9ce;
                border-radius: 2px;
                background: #fff;
                cursor: pointer;
            }

            .form-control {
                min-width: 0;
                height: 38px;
                border-color: #d4ddd3;
                border-radius: 9px;
                color: #40584d;
                font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
                font-size: 12px;

                &:focus {
                    border-color: #789989;
                    box-shadow: 0 0 0 3px rgba(59, 108, 88, 0.12);
                }
            }
        }
    }

    .color-studio-footnote {
        margin-top: 12px;
        color: #718077;
        font-size: 11px;
    }
}

.settings-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 20px;
    border-top: 1px solid #e5e8e1;
    background: #fbfaf6;

    .clearAllBtn {
        border-radius: 2px;
        font-size: 13px;
        font-weight: 700;
    }

    .settings-footer-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;

        .btn {
            min-width: 76px;
            border-radius: 2px;
            font-weight: 700;
        }

        .settings-save-button {
            border-color: #193d34;
            background: #193d34;

            &:hover,
            &:focus {
                border-color: #285b4d;
                background: #285b4d;
            }
        }
    }
}

@media (max-width: 480px) {
    #SettingBox {
        .modal-dialog {
            width: calc(100vw - 12px);
            height: calc(100vh - 12px);
            margin: 6px auto;
        }

        .modal-header,
        .modal-body {
            padding-right: 14px;
            padding-left: 14px;
        }
    }

    .color-studio {
        padding: 15px;

        .color-theme-presets {
            grid-template-columns: 1fr;
        }

        .color-theme-button {
            flex-direction: row;
            justify-content: flex-start;
            min-height: 44px;
            padding: 7px 11px;
        }

        .color-studio-fields {
            grid-template-columns: 1fr;
            gap: 10px;
        }
    }

    .settings-footer {
        align-items: stretch;
        flex-direction: column-reverse;

        .settings-footer-danger,
        .settings-footer-actions {
            display: flex;
            justify-content: flex-end;
        }

        .clearAllBtn {
            width: 100%;
        }
    }
}
</style>
