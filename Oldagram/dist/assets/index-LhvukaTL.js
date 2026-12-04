(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=[{name:`Vincent van Gogh`,username:`vincey1853`,location:`Zundert, Netherlands`,avatar:`images/avatar-vangogh.jpg`,post:`images/post-vangogh.jpg`,comment:`just took a few mushrooms lol`,likes:21},{name:`Gustave Courbet`,username:`gus1819`,location:`Ornans, France`,avatar:`images/avatar-courbet.jpg`,post:`images/post-courbet.jpg`,comment:`i'm feelin a bit stressed tbh`,likes:4},{name:`Joseph Ducreux`,username:`jd1735`,location:`Paris, France`,avatar:`images/avatar-ducreux.jpg`,post:`images/post-ducreux.jpg`,comment:`gm friends! which coin are YOU stacking up today?? post below and WAGMI!`,likes:152}],t=document.getElementById(`feed`);function n(){t.innerHTML=e.map((e,t)=>`
        <article class="container">
            <div class="post-header">
                <img class="glava round-pic" src="${e.avatar}" alt="${e.name} profile picture">
                <div>
                    <h1>${e.name}</h1>
                    <h2>${e.location}</h2>
                </div>
            </div>
            <img class="post" src="${e.post}" alt="Post by ${e.name}">
            <div class="post-info">
                <!-- Ispravljeno: svako srce zna indeks svog posta. -->
                <img class="like like-btn" data-index="${t}" src="images/icon-heart.png" alt="like icon">
                <img class="like" src="images/icon-comment.png" alt="comment icon">
                <img class="like" src="images/icon-dm.png" alt="share icon">
            </div>
            <h1 class="likes" id="likes-${t}">${e.likes} likes</h1>
            <p class="caption">
                <strong>${e.username}</strong>
                <span class="normal-letters">${e.comment}</span>
            </p>
        </article>
    `).join(``),document.querySelectorAll(`.like-btn`).forEach(t=>{t.addEventListener(`click`,function(){let n=Number(t.dataset.index);e[n].likes++,document.getElementById(`likes-${n}`).textContent=`${e[n].likes} likes`})})}n();