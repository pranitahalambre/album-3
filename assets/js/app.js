const inputform = document.getElementById('inputform');
const Addalbum = document.getElementById('Addalbum');
const Updatealbum = document.getElementById('Updatealbum');

const spinner = document.getElementById('spinner');

const albumTitle = document.getElementById('albumTitle');
const userId = document.getElementById('userId');

const cardcontainer = document.getElementById('cardcontainer');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const ALBUM_URL = `${BASE_URL}/albums`;

let albumArr = [];

function toggleSpinner(show) {
    spinner.classList.toggle('d-none', !show);
}

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2000,
        showConfirmButton: false
    });
}

function createCard(album) {
    return `
        <div class="col-lg-6 col-md-6 col-sm-12 album-col" id="${album.id}">

            <div class="card h-100">

                <div class="card-header">
                    <h5 class="text-truncate mb-0">
                        <i class="fa-solid fa-compact-disc mr-2"></i>
                        ${album.title}
                    </h5>
                </div>

                <div class="card-body">
                    <h6>Album ID : ${album.id}</h6>

                    <p>User ID : ${album.userId}</p>
                </div>

                <div class="card-footer d-flex justify-content-between">

                    <button
                        class="btn btn-success btn-sm"
                        onclick="OnEdit(this)">

                        <i class="fa-solid fa-pen-to-square mr-1"></i>
                        Edit
                    </button>

                    <button
                        class="btn btn-danger btn-sm"
                        onclick="OnRemove(this)">

                        <i class="fa-solid fa-trash mr-1"></i>
                        Delete
                    </button>

                </div>

            </div>

        </div>
    `;
}

function renderAlbums(albums) {

    cardcontainer.innerHTML = '';

    albums.forEach((album, index) => {

        setTimeout(() => {

            cardcontainer.insertAdjacentHTML(
                'beforeend',
                createCard(album)
            );

        }, index * 80);
    });
}

function fetchAlbums() {

    toggleSpinner(true);

    const xhr = new XMLHttpRequest();

    xhr.open('GET', ALBUM_URL);

    xhr.send();

    xhr.onload = function () {

        toggleSpinner(false);

        if (xhr.status >= 200 && xhr.status < 300) {

            albumArr = JSON.parse(xhr.responseText);

            renderAlbums([...albumArr].reverse());

        } else {

            snackbar('Failed to fetch albums', 'error');
        }
    };
}

fetchAlbums();

function onsubmit(e) {

    e.preventDefault();

    const newAlbum = {
        title: albumTitle.value.trim(),
        userId: Number(userId.value)
    };

    toggleSpinner(true);

    const xhr = new XMLHttpRequest();

    xhr.open('POST', ALBUM_URL);

    xhr.setRequestHeader(
        'Content-Type',
        'application/json; charset=UTF-8'
    );

    xhr.send(JSON.stringify(newAlbum));

    xhr.onload = function () {

        toggleSpinner(false);

        if (xhr.status >= 200 && xhr.status < 300) {

            const response = JSON.parse(xhr.responseText);

            const album = {
                ...newAlbum,
                id: response.id
            };

            cardcontainer.insertAdjacentHTML(
                'afterbegin',
                createCard(album)
            );

            albumArr.unshift(album);

            inputform.reset();

            snackbar('Album added successfully', 'success');
        }
    };
}

function OnEdit(ele) {

    const editId = Number(
        ele.closest('[id]').id
    );

    const album = albumArr.find(
        item => item.id === editId
    );

    if (!album) return;

    localStorage.setItem('editId', editId);

    albumTitle.value = album.title;
    userId.value = album.userId;

    Addalbum.classList.add('d-none');
    Updatealbum.classList.remove('d-none');

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function onupdate() {

    const updateId = Number(
        localStorage.getItem('editId')
    );

    const updatedAlbum = {
        id: updateId,
        title: albumTitle.value.trim(),
        userId: Number(userId.value)
    };

    toggleSpinner(true);

    const xhr = new XMLHttpRequest();

    xhr.open('PUT', `${ALBUM_URL}/${updateId}`);

    xhr.setRequestHeader(
        'Content-Type',
        'application/json; charset=UTF-8'
    );

    xhr.send(JSON.stringify(updatedAlbum));

    xhr.onload = function () {

        toggleSpinner(false);

        if (xhr.status >= 200 && xhr.status < 300) {

            const card = document.getElementById(updateId);

            card.querySelector('.card-header h5').innerHTML = `
                <i class="fa-solid fa-compact-disc mr-2"></i>
                ${updatedAlbum.title}
            `;

            card.querySelector('.card-body h6').innerText =
                `Album ID : ${updatedAlbum.id}`;

            card.querySelector('.card-body p').innerText =
                `User ID : ${updatedAlbum.userId}`;

            const index = albumArr.findIndex(
                item => item.id === updateId
            );

            albumArr[index] = updatedAlbum;

            inputform.reset();

            Addalbum.classList.remove('d-none');
            Updatealbum.classList.add('d-none');

            localStorage.removeItem('editId');

            snackbar('Album updated successfully', 'success');
        }
    };
}

function OnRemove(ele) {

    const removeId = Number(
        ele.closest('[id]').id
    );

    Swal.fire({
        title: 'Are you sure? you want to delete this album?',
        text: 'You will not be able to revert it.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Delete'
    }).then(result => {

        if (!result.isConfirmed) return;

        toggleSpinner(true);

        const xhr = new XMLHttpRequest();

        xhr.open('DELETE', `${ALBUM_URL}/${removeId}`);

        xhr.send();

        xhr.onload = function () {

            toggleSpinner(false);

            if (xhr.status >= 200 && xhr.status < 300) {

                ele.closest('[id]').remove();

                albumArr = albumArr.filter(
                    item => item.id !== removeId
                );

                snackbar('Album deleted successfully', 'success');
            }
        };
    });
}

inputform.addEventListener('submit', onsubmit);
Updatealbum.addEventListener('click', onupdate);