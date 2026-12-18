<template>
    <div v-show="!isTutorial" class="google-support-box">
        <ins v-show="!adBlocked" ref="slot" class="adsbygoogle"
            style="display:block"
            data-ad-format="fluid"
            data-ad-layout-key="-fb+5w+4e-db+86"
            data-ad-client="ca-pub-3068501078221920"
            data-ad-slot="1897408904"></ins>
        <div v-if="adBlocked" class="error">AdBlock 啟用，Google AdSense 無法使用</div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
    computed: {
        ...mapGetters(['adBlocked', 'isTutorial']),
    },
    mounted(){
        this.adObserver = new IntersectionObserver(([entry], observer) => {
            if (!entry.isIntersecting || !entry.boundingClientRect.width || this.adBlocked || this.isTutorial) {
                return;
            }

            observer.disconnect();
            (window.adsbygoogle = window.adsbygoogle || []).push({});
        });
        this.adObserver.observe(this.$refs.slot);
    },
    beforeUnmount(){
        this.adObserver.disconnect();
    },
};
</script>
