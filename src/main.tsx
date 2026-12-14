import {createRoot} from 'react-dom/client';
import Game from './Game';
import './style.css';
createRoot(document.getElementById('root')!).render(<Game/>);

if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{});});}
