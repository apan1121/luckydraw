<template>
    <div id="PrizeListBox" ref="box" class="modal" tabindex="-1"
        role="dialog"
    >
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <div class="prize-modal-heading">
                        <h5 class="modal-title">
                            <i class="fas fa-award" aria-hidden="true"></i>
                            獎項名單
                        </h5>
                        <span class="prize-count" :aria-label="`已抽出 ${inputPrizeListCnt.cnt} 名，總名額 ${inputPrizeListCnt.amount} 名`">
                            <strong>{{ inputPrizeListCnt.cnt }}</strong>
                            <span>/</span>
                            {{ inputPrizeListCnt.amount }} 名額
                        </span>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"
                        aria-label="Close"
                    >
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="prize-list-toolbar">
                    <div class="btn-group prize-mode-switch" role="group" aria-label="獎項編輯格式">
                        <button type="button" class="btn" :class="editorMode === 'list' ? 'btn-primary' : 'btn-outline-secondary'" @click="switchEditorMode('list')">
                            獎項列表
                        </button>
                        <button type="button" class="btn" :class="editorMode === 'csv' ? 'btn-primary' : 'btn-outline-secondary'" @click="switchEditorMode('csv')">
                            CSV
                        </button>
                    </div>
                    <span v-if="editorMode === 'list' && prizeList.length" class="prize-list-hint">
                        <i class="fas fa-grip-lines" aria-hidden="true"></i> 拖曳左側把手調整順序
                    </span>
                    </div>
                    <template v-if="editorMode === 'list'">
                    <draggable
                        v-model="sortablePrizes"
                        item-key="prize_sn"
                        :force-fallback="true"
                        handle=".handler"
                        @change="sortCallback"
                    >
                        <template #item="{ element: prizeInfo }">
                            <div class="input-group prize-row mb-2" :class="{ prizeListGroup: editPrizeInfo?.prize_sn !== prizeInfo.prize_sn }">
                                <div class="input-group-prepend handler cursor-pointer">
                                    <span class="input-group-text">
                                        <i class="fas fa-bars"></i>
                                    </span>
                                </div>
                                <template v-if="editPrizeInfo?.prize_sn === prizeInfo.prize_sn">
                                    <input v-model="editPrizeInfo.title" type="text"
                                        class="form-control" placeholder="編輯獎項名稱"
                                    >
                                    <input v-model.number="editPrizeInfo.amount" type="number"
                                        class="form-control" placeholder="數量"
                                        min="1"
                                        step="1"
                                    >
                                    <div class="input-group-append">
                                        <button type="button" class="input-group-text prize-action prize-save" aria-label="儲存獎項" @click="saveEditPrizeAct">
                                            <i class="far fa-save"></i>
                                        </button>
                                    </div>
                                </template>
                                <template v-else>
                                    <div class="form-control">
                                        {{ prizeInfo.title }} ({{ prizeInfo.amount }})
                                    </div>
                                    <div class="input-group-append">
                                        <button type="button" class="input-group-text prize-action" :aria-label="`編輯 ${prizeInfo.title}`" @click="openEditPrize(prizeInfo)">
                                            <i class="far fa-edit"></i>
                                        </button>
                                    </div>
                                    <div class="input-group-append">
                                        <button type="button" class="input-group-text prize-action prize-delete" :aria-label="`刪除 ${prizeInfo.title}`" @click="delPrizeAct(prizeInfo)">
                                            <i class="fas fa-trash-alt"></i>
                                        </button>
                                    </div>
                                </template>
                            </div>
                        </template>
                    </draggable>

                    <template v-if="prizeList.length > 0">
                        <hr />
                    </template>

                    <template v-if="!addNewFlag">
                        <button id="AddPrize" type="button" class="btn btn-info btn-block prize-add-button" @click="openAddPrize(true)">
                            <i class="fas fa-plus" aria-hidden="true"></i>
                            新增獎項
                        </button>
                    </template>
                    <template v-else>
                        <div id="AddPrizeGroup" class="input-group mb-3">
                            <input v-model="newPrize.title"
                                name="title"
                                type="text"
                                class="form-control"
                                placeholder="新增的獎項名稱"
                            >
                            <input v-model.number="newPrize.amount"
                                name="amount"
                                type="number"
                                class="form-control" placeholder="數量"
                                min="1"
                                step="1"
                            >
                            <div class="input-group-append">
                                <button type="button" class="input-group-text prize-action prize-save" aria-label="儲存新獎項" @click="saveNewPrizeAct">
                                    <i class="far fa-save"></i>
                                </button>
                            </div>
                        </div>
                    </template>
                    </template>
                    <div v-else>
                        <div class="alert alert-info py-2" role="note">
                            CSV 欄位：<code>prize_sn,title,amount,order</code>。匯入會取代目前有效獎項；保留相同 prize_sn 可保留得獎關聯，省略的獎項會停用。
                        </div>
                        <div class="mb-2">
                            <button type="button" class="btn btn-warning mr-2" @click="downloadPrizeCsv">
                                下載 CSV
                            </button>
                            <label class="btn btn-success mb-0">
                                上傳 CSV
                                <input type="file" accept=".csv,text/csv" class="d-none" @change="loadPrizeCsv">
                            </label>
                        </div>
                        <textarea
                            v-model="prizeCsvTextarea"
                            name="prizeCsvTextarea"
                            class="form-control"
                            rows="12"
                            placeholder="prize_sn,title,amount,order&#10;,特獎,1,1"
                            aria-label="獎項 CSV 內容"
                        ></textarea>
                        <div class="small mt-2" aria-live="polite">
                            <div v-if="prizeCsvValidation.errors.length" class="text-danger">
                                <div v-for="(error, index) in prizeCsvValidation.errors" :key="index">{{ error }}</div>
                            </div>
                            <div v-else class="text-success">
                                已辨識 {{ prizeCsvValidation.rows.length }} 個獎項，名額合計 {{ prizeCsvValidation.totalAmount }}。
                            </div>
                            <ul v-if="prizeCsvValidation.rows.length" class="mt-1 mb-0 pl-3">
                                <li v-for="row in prizeCsvValidation.rows.slice().sort((a, b) => a.order - b.order).slice(0, 5)" :key="`${row.prize_sn}-${row.order}-${row.title}`">
                                    {{ row.order }}. {{ row.title }}（{{ row.amount }} 名）
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div v-if="editorMode === 'csv'" class="modal-footer">
                    <button type="button" class="btn btn-secondary" @click="switchEditorMode('list')">返回列表</button>
                    <button type="button" class="btn btn-primary" :disabled="!prizeCsvValidation.valid" @click="applyPrizeCsv">套用 CSV 獎項</button>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import $ from 'jquery';
import draggable from 'vuedraggable';
import * as Papa from 'papaparse';

import { downloadFile, popup, string, trackJS } from 'lib/common/util';
import { mapActions, mapMutations, mapGetters } from 'vuex';

export default {
    components: {
        draggable,
    },
    filters: {},
    props: {},
    data(){
        return {
            addNewFlag: false,
            newPrize: {
                title: '',
                amount: 1,
            },
            inputPrizeList: [],
            editPrizeInfo: null,
            editorMode: 'list',
            prizeCsvTextarea: '',
        };
    },
    computed: {
        ...mapGetters([
            'triggerOpenPrizeList',
            'prizeList',
        ]),
        sortablePrizes: {
            get(){
                return this.inputPrizeList.filter(prize => prize.del === false);
            },
            set(prizes){
                let index = 0;
                this.inputPrizeList = this.inputPrizeList.map(prize => (
                    prize.del === false ? prizes[index++] : prize
                ));
            },
        },
        inputPrizeListCnt(){
            let PrizeCnt = 0;
            let PrizeAmountCnt = 0;
            this.inputPrizeList.forEach((info) => {
                if (info.del === false) {
                    PrizeCnt += 1;
                    PrizeAmountCnt += info.amount;
                }
            });
            return { cnt: PrizeCnt, amount: PrizeAmountCnt };
        },
        prizeCsvValidation(){
            const result = Papa.parse(this.prizeCsvTextarea, {
                header: true,
                skipEmptyLines: true,
                transformHeader: header => header.trim().toLowerCase(),
            });
            const errors = [];
            const fields = result.meta.fields || [];
            ['title', 'amount'].forEach((field) => {
                if (!fields.includes(field)) errors.push(`CSV 必須包含 ${field} 欄位。`);
            });
            fields.filter(field => !['prize_sn', 'title', 'amount', 'order'].includes(field)).forEach((field) => {
                errors.push(`CSV 欄位「${field}」不支援。`);
            });
            result.errors.forEach((error) => {
                errors.push(`第 ${error.row + 2} 列：${error.message}`);
            });
            const rows = result.data.map((row, index) => {
                const title = String(row.title || '').trim();
                const amount = Number(String(row.amount || '').trim());
                const prize_sn = String(row.prize_sn || '').trim();
                const orderValue = String(row.order || '').trim();
                const order = orderValue ? Number(orderValue) : index + 1;
                if (!title) errors.push(`第 ${index + 2} 列缺少獎項名稱。`);
                if (!Number.isSafeInteger(amount) || amount < 1) errors.push(`第 ${index + 2} 列名額必須是正整數。`);
                if (!Number.isSafeInteger(order) || order < 1) errors.push(`第 ${index + 2} 列排序必須是正整數。`);
                if (prize_sn && !this.inputPrizeList.some(prize => prize.prize_sn === prize_sn)) {
                    errors.push(`第 ${index + 2} 列 prize_sn 不屬於目前活動；新增獎項請留空。`);
                }
                return { prize_sn, title, amount, order };
            });
            const titles = new Set();
            const ids = new Set();
            const orders = new Set();
            rows.forEach((row, index) => {
                if (row.title && titles.has(row.title)) errors.push(`第 ${index + 2} 列獎項「${row.title}」重複。`);
                if (row.prize_sn && ids.has(row.prize_sn)) errors.push(`第 ${index + 2} 列 prize_sn 重複。`);
                if (orders.has(row.order)) errors.push(`排序 ${row.order} 重複，請使用不同的 order。`);
                const oldTitle = this.inputPrizeList.find(prize => prize.title === row.title && prize.prize_sn !== row.prize_sn);
                if (row.title && oldTitle) errors.push(`獎項「${row.title}」已存在，請沿用其 prize_sn。`);
                if (row.title) titles.add(row.title);
                if (row.prize_sn) ids.add(row.prize_sn);
                orders.add(row.order);
            });
            if (rows.length === 0) errors.push('CSV 至少需要一筆獎項資料。');
            return {
                rows,
                errors,
                valid: errors.length === 0,
                totalAmount: rows.reduce((sum, row) => sum + (Number.isSafeInteger(row.amount) && row.amount > 0 ? row.amount : 0), 0),
            };
        },
    },
    watch: {
        triggerOpenPrizeList: {
            handler(){
                if (this.triggerOpenPrizeList) {
                    $(this.$refs.box).modal('show');
                } else {
                    $(this.$refs.box).modal('hide');
                }
            },
        },
        inputPrizeList: {
            deep: true,
            handler(){
                const that = this;
                const prizeList = JSON.stringify(that.prizeList);
                const inputPrizeList = JSON.stringify(that.inputPrizeList);
                if (prizeList !== inputPrizeList) {
                    that.syncPrizeList(JSON.parse(inputPrizeList));
                }
            },
        },
    },
    created(){},
    mounted(){
        const that = this;

        $(this.$refs.box).bind('shown.bs.modal', () => {
            that.inputPrizeList = JSON.parse(JSON.stringify(that.prizeList));
            that.addNewFlag = false;
            that.newPrize = {
                title: '',
                amount: 1,
            };

            if (that.inputPrizeList.length === 0) {
                that.addNewFlag = true;
            }
            that.editPrizeInfo = null;
            that.editorMode = 'list';
            that.prizeCsvTextarea = that.createPrizeCsv(that.inputPrizeList);

            trackJS.mixpanel('PrizeListOpen_click');
            trackJS.gtag('event', 'PrizeListOpen_click');
        });

        $(that.$refs.box).bind('hidden.bs.modal', () => {
            trackJS.mixpanel('PrizeListClose_click');
            trackJS.gtag('event', 'PrizeListClose_click');
        });

        if (this.triggerOpenPrizeList) {
            $(this.$refs.box).modal('show');
        } else {
            $(this.$refs.box).modal('hide');
        }
    },
    updated(){},
    methods: {
        ...mapActions({}),
        ...mapMutations({
            syncPrizeList: 'syncPrizeList',
        }),
        openAddPrize(){
            const that = this;
            that.newPrize = {
                title: '',
                amount: 1,
            };
            that.addNewFlag = true;
        },
        saveNewPrizeAct(){
            const that = this;
            if (!!that.newPrize.title) {
                const inputPrizeList = JSON.parse(JSON.stringify(that.inputPrizeList));
                const prizeListTitle = inputPrizeList.map(item => item.title);

                if (!prizeListTitle.includes(that.newPrize.title)) {
                    const params = {
                        prize_sn: string.getRandomString(10),
                        title: '獎勵',
                        amount: 1,
                        del: false,
                        ...that.newPrize,
                    };
                    that.inputPrizeList.push(params);
                    that.addNewFlag = false;

                    trackJS.mixpanel('PrizeListAdd_click', { prize_amount: params.amount });
                    trackJS.gtag('event', 'PrizeListAdd_click', { prize_amount: params.amount });
                } else {
                    popup.warning({
                        html: '已有相同的獎項',
                    });
                }
            } else {
                that.addNewFlag = false;
            }
        },
        openEditPrize(prizeInfo){
            const that = this;
            that.editPrizeInfo = JSON.parse(JSON.stringify(prizeInfo));
        },
        saveEditPrizeAct(){
            const that = this;
            if (that.editPrizeInfo) {
                const editPrizeInfo = JSON.parse(JSON.stringify(that.editPrizeInfo));
                const inputPrizeList = JSON.parse(JSON.stringify(that.inputPrizeList));

                let match = false;
                inputPrizeList.forEach((item) => {
                    if (item.prize_sn !== editPrizeInfo.prize_sn && item.title === editPrizeInfo.title) {
                        match = true;
                    }
                });

                if (!match) {
                    let focus_index = false;
                    inputPrizeList.forEach((item, index) => {
                        if (item.prize_sn === editPrizeInfo.prize_sn) {
                            focus_index = index;
                        }
                    });

                    if (focus_index === false) {
                        inputPrizeList.del = false;
                        inputPrizeList.push(editPrizeInfo);
                    } else {
                        inputPrizeList[focus_index] = editPrizeInfo;
                    }

                    that.inputPrizeList = inputPrizeList;
                    trackJS.mixpanel('PrizeListEditSave_click', { prize_amount: editPrizeInfo.amount });
                    trackJS.gtag('event', 'PrizeListEditSave_click', { prize_amount: editPrizeInfo.amount });
                    that.editPrizeInfo = null;
                } else {
                    popup.warning({
                        html: '已有相同的獎項',
                    });
                }
            }
        },
        delPrizeAct(prizeInfo){
            const that = this;
            popup.warning({
                html: '您確定要刪除此筆獎項嗎？對應的得獎資訊也都會消除唷',
            }, () => {
                const inputPrizeList = JSON.parse(JSON.stringify(that.inputPrizeList));
                let focus_index = false;
                inputPrizeList.forEach((item, index) => {
                    if (item.prize_sn === prizeInfo.prize_sn) {
                        focus_index = index;
                    }
                });
                if (focus_index !== false) {
                    inputPrizeList[focus_index].del = true;
                    trackJS.mixpanel('PrizeListEditDel_click');
                    trackJS.gtag('event', 'PrizeListEditDel_click');
                }
                that.inputPrizeList = inputPrizeList;
            });
        },
        sortCallback(){
            const metrics = { prize_count: this.sortablePrizes.length };
            trackJS.mixpanel('PrizeListSort_trigger', metrics);
            trackJS.gtag('event', 'PrizeListSort_trigger', metrics);
        },
        createPrizeCsv(prizes){
            const rows = prizes.filter(prize => prize.del === false).map((prize, index) => ({
                prize_sn: prize.prize_sn,
                title: prize.title,
                amount: prize.amount,
                order: index + 1,
            }));
            return Papa.unparse({
                fields: ['prize_sn', 'title', 'amount', 'order'],
                quotes: true,
                data: rows,
            });
        },
        switchEditorMode(mode){
            if (mode === 'csv' && this.editorMode !== 'csv') {
                this.prizeCsvTextarea = this.createPrizeCsv(this.inputPrizeList);
            }
            this.editorMode = mode;
        },
        downloadPrizeCsv(){
            downloadFile(this.createPrizeCsv(this.inputPrizeList), 'luckydraw-prizes.csv', 'text/csv;charset=utf-8');
        },
        async loadPrizeCsv(event){
            const [file] = event.target.files || [];
            if (!file) return;
            if (file.size > 10 * 1024 * 1024) {
                popup.warning({ html: 'CSV 檔案不能大於 10 MB。' });
                event.target.value = '';
                return;
            }
            this.prizeCsvTextarea = await file.text();
            this.editorMode = 'csv';
            event.target.value = '';
        },
        applyPrizeCsv(){
            if (!this.prizeCsvValidation.valid) return;
            const currentPrizes = JSON.parse(JSON.stringify(this.inputPrizeList));
            const activeRows = this.prizeCsvValidation.rows
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((row) => {
                    const existing = currentPrizes.find(prize => prize.prize_sn === row.prize_sn);
                    return {
                        ...(existing || {}),
                        prize_sn: existing?.prize_sn || string.getRandomString(10),
                        title: row.title,
                        amount: row.amount,
                        del: false,
                    };
                });
            const importedIds = new Set(activeRows.map(prize => prize.prize_sn));
            const removedPrizes = currentPrizes
                .filter(prize => prize.del || !importedIds.has(prize.prize_sn))
                .map(prize => ({ ...prize, del: true }));
            this.inputPrizeList = [...activeRows, ...removedPrizes];
            this.editorMode = 'list';
            trackJS.mixpanel('PrizeListImportCSV_click', { prize_count: activeRows.length });
            trackJS.gtag('event', 'PrizeListImportCSV_click', { prize_count: activeRows.length });
        },
    },
};
</script>
<style lang="scss" scoped>
#PrizeListBox {
    --prize-ink: #18382f;
    --prize-muted: #6d7772;
    --prize-line: #dce3dd;
    --prize-paper: #fbfaf6;
    --prize-accent: #bd8735;
    .modal-dialog { max-width: 820px; max-height: calc(100vh - 32px); }
    .modal-content { display: flex; flex-direction: column; max-height: calc(100vh - 32px); border: 1px solid #d8ddd5; border-radius: 3px; box-shadow: 0 18px 54px rgba(24, 39, 31, .22); overflow: hidden; }
    .modal-header, .modal-footer { flex: 0 0 auto; }
    .modal-header { padding: 16px 22px; border-bottom: 1px solid var(--prize-line); background: var(--prize-paper); }
    .prize-modal-heading { display: flex; align-items: center; gap: 14px; color: var(--prize-ink); }
    .modal-title { display: flex; align-items: center; gap: 10px; font-weight: 700; letter-spacing: -.02em; }
    .modal-title i { color: var(--prize-accent); }
    .prize-count { display: inline-flex; align-items: baseline; gap: 5px; padding: 4px 10px; border: 1px solid var(--prize-line); border-radius: 2px; color: var(--prize-muted); background: #fff; font-size: 12px; }
    .prize-count strong { color: var(--prize-ink); font-size: 14px; }
    .modal-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 18px 22px 22px; background: #fff; }
    .prize-list-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
    .prize-mode-switch .btn { min-width: 88px; padding: 8px 13px; border-radius: 2px; font-size: 13px; font-weight: 600; }
    .prize-list-hint { color: var(--prize-muted); font-size: 12px; }
    .prize-list-hint i { margin-right: 5px; color: #98a29b; }
    .prize-row { margin-bottom: 8px !important; }
    .prize-row .form-control { min-height: 42px; border-color: var(--prize-line); color: #293b34; }
    .prize-row .form-control:not(input) { display: flex; align-items: center; background: #fff; }
    .prize-row .input-group-text { border-color: var(--prize-line); background: #f5f6f2; color: #5d6a63; }
    .handler { cursor: grab; }
    .handler:active { cursor: grabbing; }
    .prize-action { display: inline-flex; align-items: center; justify-content: center; min-width: 42px; padding: 0 12px; cursor: pointer; transition: background-color .15s ease, color .15s ease; }
    .prize-action:hover { background: #e9eee8; color: var(--prize-ink); }
    .prize-delete:hover { background: #fbefed; color: #ad413a; }
    .prize-save { background: var(--prize-ink) !important; color: #fff !important; }
    .prize-save:hover { background: #285548 !important; }
    .prize-add-button { display: flex; align-items: center; justify-content: center; gap: 9px; min-height: 42px; margin-top: 12px; border: 0; border-radius: 2px; background: var(--prize-ink); color: #fff; font-weight: 600; }
    .prize-add-button:hover { background: #285548; }
    .modal-footer { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; border-top: 1px solid var(--prize-line); background: var(--prize-paper); }
    .modal-footer .btn { border-radius: 2px; }
    .form-control, .btn, .input-group-text { border-radius: 2px; }
    @media (max-width: 575px) {
        .modal-dialog { margin: 8px; max-height: calc(100vh - 16px); }
        .modal-content { max-height: calc(100vh - 16px); }
        .modal-header { padding: 14px 15px; }
        .modal-body { padding: 14px 12px 16px; }
        .prize-list-toolbar { align-items: flex-start; flex-direction: column; gap: 8px; margin-bottom: 10px; }
        .prize-mode-switch { width: 100%; }
        .prize-mode-switch .btn { flex: 1; }
        .prize-list-hint { align-self: flex-end; }
        .prize-row .form-control { min-width: 0; padding: 7px 9px; font-size: 13px; }
        .prize-row .input-group-prepend .input-group-text { padding: 0 9px; }
        .prize-action { min-width: 36px; padding: 0 9px; }
        .prize-count { margin-left: auto; }
    }
}
</style>
