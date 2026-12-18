import { createApp, defineAsyncComponent } from 'vue';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap';
import '../../css/page/page.scss';
import '../../css/page/tutorial.scss';

import { createStore } from 'lib/store/index';
import './app';

const MainPage = defineAsyncComponent(() => import('components/MainPage/main.vue'));

createApp(MainPage).use(createStore(['common'])).mount('#appBox');
