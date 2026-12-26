import '@fontsource-variable/fraunces/soft.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '@fontsource-variable/pixelify-sans/wght.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import './ui/style.css';
import './ui/cohesion.css';
import './ui/finale.css';
import { App } from './ui/app';

void new App(document.getElementById('app')!).boot();
