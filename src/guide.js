/* 설치 안내(/guide): 보고 있는 기기의 설명을 맨 위에 펼쳐 둔다 */
(()=>{
const ua=navigator.userAgent;
const id=/iPhone|iPad/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'iphone':/Android/.test(ua)?'android':'pc';
const d=document.getElementById(id);
d.open=true;d.parentNode.prepend(d);
})();
