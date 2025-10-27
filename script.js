    const container = document.getElementById("card-container");
    const searchInput = document.getElementById("search-input");

    let allUsers = [];
    let filteredUsers = [];
    let currentIndex = 0;
    const usersPerPage = 12;
    let isLoading = false;

    const sentinel = document.createElement("div");
    sentinel.className = "col-span-full flex justify-center items-center h-40";
    sentinel.innerHTML = `
      <div class="loading-spinner"></div>
      <p class="ml-3 text-gray-600">Loading more profiles...</p>
    `;

    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !isLoading) loadMore();
    });

    const debounce = (fn, delay) => {
      let timeout;
      return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn(...args), delay);
      };
    };

    function createCard(user, index) {
      const card = document.createElement("div");
      card.className = "card bg-white w-full max-w-sm rounded-3xl shadow-xl overflow-hidden opacity-0 animate-fadeIn";
      card.style.animationDelay = `${index * 0.05}s`;

      card.innerHTML = `
        <div class="h-32 premium-gradient"></div>
        <div class="relative -mt-16 flex justify-center">
          <img src="${user.picture.large}" alt="${user.name.first} ${user.name.last}"
               class="w-32 h-32 rounded-full border-4 border-white shadow-lg transition-transform duration-300 hover:scale-105" />
        </div>
        <div class="text-center mt-4 px-6 pb-8">
          <h2 class="text-2xl font-bold text-gray-900">${user.name.first} ${user.name.last}</h2>
          <p class="text-sm text-gray-500 mb-2">${user.location.city}, ${user.location.country}</p>
          <p class="text-xs text-gray-400 mb-4">Age: ${user.dob.age} | ${user.email}</p>
          <div class="flex justify-center gap-6 mb-6 text-gray-600 text-xl">
            <a href="https://twitter.com/${user.login.username}" target="_blank" class="hover:text-indigo-600"><i class="fa-brands fa-twitter"></i></a>
            <a href="https://linkedin.com/in/${user.login.username}" target="_blank" class="hover:text-indigo-600"><i class="fa-brands fa-linkedin"></i></a>
            <a href="https://github.com/${user.login.username}" target="_blank" class="hover:text-indigo-600"><i class="fa-brands fa-github"></i></a>
          </div>
          <div class="flex justify-center gap-4">
            <button class="px-6 py-3 text-sm font-semibold rounded-xl premium-button text-white shadow-md hover:shadow-lg">Follow</button>
            <button class="px-6 py-3 text-sm font-semibold rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100">Message</button>
          </div>
        </div>
      `;
      return card;
    }

    function loadMore() {
      if (isLoading || currentIndex >= filteredUsers.length) return;
      isLoading = true;

      const batch = filteredUsers.slice(currentIndex, currentIndex + usersPerPage);
      batch.forEach((user, i) => {
        const card = createCard(user, i);
        if (sentinel.parentNode) container.insertBefore(card, sentinel);
        else container.appendChild(card);
      });

      currentIndex += batch.length;
      if (currentIndex < filteredUsers.length) {
        if (!sentinel.parentNode) {
          container.appendChild(sentinel);
          observer.observe(sentinel);
        }
      } else {
        sentinel.remove();
      }

      isLoading = false;
    }

    container.innerHTML = `
      <div class="col-span-full flex justify-center items-center h-40">
        <div class="loading-spinner"></div>
        <p class="ml-3 text-gray-600">Loading premium profiles...</p>
      </div>
    `;

    fetch('https://randomuser.me/api/?results=200&inc=name,location,picture,login,email,dob&nat=us,gb,au')
      .then(res => res.json())
      .then(data => {
        allUsers = data.results;
        filteredUsers = allUsers;
        container.innerHTML = '';
        loadMore();
      })
      .catch(() => {
        container.innerHTML = `<p class="col-span-full text-center text-red-500 font-semibold">Failed to load profiles. Please try again.</p>`;
      });

    const handleSearch = debounce(term => {
      filteredUsers = allUsers.filter(u => {
        const name = `${u.name.first} ${u.name.last}`.toLowerCase();
        const loc = `${u.location.city} ${u.location.country}`.toLowerCase();
        return name.includes(term) || loc.includes(term);
      });

      container.innerHTML = '';
      currentIndex = 0;

      if (filteredUsers.length === 0) {
        container.innerHTML = `<p class="col-span-full text-center text-gray-600 font-semibold">No profiles match your search.</p>`;
      } else {
        loadMore();
      }
    }, 300);

    searchInput.addEventListener('input', e => handleSearch(e.target.value.toLowerCase()));
