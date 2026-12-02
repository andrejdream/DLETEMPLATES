(function(){
	/* Карусели: стрелки, перетаскивание мышью, свайп на телефоне (родной скролл) */
	function upd(track){
		var blk=track.closest('.block');if(!blk)return;
		var prev=blk.querySelector('[data-dir="-1"]'),next=blk.querySelector('[data-dir="1"]'),
			arrows=blk.querySelector('.arrows'),max=track.scrollWidth-track.clientWidth-2;
		if(prev)prev.disabled=track.scrollLeft<=2;
		if(next)next.disabled=track.scrollLeft>=max;
		if(arrows)arrows.style.visibility=max>0?'visible':'hidden';
	}
	function all(){[].forEach.call(document.querySelectorAll('.track'),upd)}
	document.addEventListener('click',function(e){
		var b=e.target.closest('.arrow');if(!b)return;
		var tr=b.closest('.block').querySelector('.track');
		tr.scrollBy({left:(+b.dataset.dir)*tr.clientWidth*0.9,behavior:'smooth'});
	});
	document.addEventListener('scroll',function(e){
		if(e.target.classList&&e.target.classList.contains('track'))upd(e.target);
	},true);
	var drag=null,suppress=false;
	document.addEventListener('mousedown',function(e){
		var t=e.target.closest('.track');if(!t||e.button)return;
		drag={t:t,x:e.pageX,l:t.scrollLeft,moved:false};
	});
	document.addEventListener('mousemove',function(e){
		if(!drag)return;var dx=e.pageX-drag.x;
		if(Math.abs(dx)>5){drag.moved=true;drag.t.style.scrollSnapType='none';drag.t.style.scrollBehavior='auto';drag.t.scrollLeft=drag.l-dx}
	});
	document.addEventListener('mouseup',function(){
		if(!drag)return;var t=drag.t;suppress=drag.moved;drag=null;
		t.style.scrollSnapType='';t.style.scrollBehavior='';
		setTimeout(function(){suppress=false},0);
	});
	document.addEventListener('click',function(e){if(suppress){e.preventDefault();e.stopPropagation()}},true);
	window.addEventListener('resize',all);window.addEventListener('load',all);
	window.uniproCarousel={update:all};
})();
