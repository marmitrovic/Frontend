const posts = [
    {
        name: "Vincent van Gogh",
        username: "vincey1853",
        location: "Zundert, Netherlands",
        avatar: "images/avatar-vangogh.jpg",
        post: "images/post-vangogh.jpg",
        comment: "just took a few mushrooms lol",
        likes: 21
    },
    {
        name: "Gustave Courbet",
        username: "gus1819",
        location: "Ornans, France",
        avatar: "images/avatar-courbet.jpg",
        post: "images/post-courbet.jpg",
        comment: "i'm feelin a bit stressed tbh",
        likes: 4
    },
    {
        name: "Joseph Ducreux",
        username: "jd1735",
        location: "Paris, France",
        avatar: "images/avatar-ducreux.jpg",
        post: "images/post-ducreux.jpg",
        comment: "gm friends! which coin are YOU stacking up today?? post below and WAGMI!",
        likes: 152
    }
]

// Ispravljeno: ovde se čuva glavni element u koji se prikazuju svi postovi.
const feed = document.getElementById("feed")

function renderPosts() {
    // Ispravljeno: umesto prikaza samo posts[0], map prolazi kroz sve postove u nizu.
    feed.innerHTML = posts.map((post, index) => `
        <article class="container">
            <div class="post-header">
                <img class="glava round-pic" src="${post.avatar}" alt="${post.name} profile picture">
                <div>
                    <h1>${post.name}</h1>
                    <h2>${post.location}</h2>
                </div>
            </div>
            <img class="post" src="${post.post}" alt="Post by ${post.name}">
            <div class="post-info">
                <!-- Ispravljeno: svako srce zna indeks svog posta. -->
                <img class="like like-btn" data-index="${index}" src="images/icon-heart.png" alt="like icon">
                <img class="like" src="images/icon-comment.png" alt="comment icon">
                <img class="like" src="images/icon-dm.png" alt="share icon">
            </div>
            <h1 class="likes" id="likes-${index}">${post.likes} likes</h1>
            <p class="caption">
                <strong>${post.username}</strong>
                <span class="normal-letters">${post.comment}</span>
            </p>
        </article>
    `).join("")

    // Ispravljeno: nepotrebna onclick="increaseLikes()" funkcija zamenjena ovim addEventListener događajima.
    document.querySelectorAll(".like-btn").forEach(button => {
        button.addEventListener("click", function() {
            const postIndex = Number(button.dataset.index)
            posts[postIndex].likes++
            document.getElementById(`likes-${postIndex}`).textContent = `${posts[postIndex].likes} likes`
        })
    })
}

renderPosts()



