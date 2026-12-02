(function(){
	/* Убирает счётчик новостей из меню категорий ({catmenu}).
	   Основной способ: отключить счётчик в настройках DLE (см. README). Этот скрипт страхует шаблон. */
	var num=/^\s*[\(\[]?\d+[\)\]]?\s*$/;
	[].forEach.call(document.querySelectorAll('.nav li'),function(li){
		var a=li.querySelector('a');if(!a)return;
		[].slice.call(a.children).forEach(function(el){if(num.test(el.textContent))el.remove()});
		[].slice.call(li.childNodes).forEach(function(n){
			if(n===a||li.contains(n)&&n.parentNode!==li)return;
			if((n.nodeType===1&&n.tagName!=='UL'&&num.test(n.textContent))||(n.nodeType===3&&num.test(n.textContent)&&n.textContent.trim()))n.parentNode.removeChild(n);
		});
		var last=a.lastChild;
		if(last&&last.nodeType===3&&/\S\s+\d+\s*$/.test(last.textContent))last.textContent=last.textContent.replace(/\s+\d+\s*$/,'');
	});
})();
