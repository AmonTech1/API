
(function () {
  function getCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : '';
  }

  function clearCookie(name) {
    document.cookie = name + '=; Max-Age=0; path=/';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  window.__apikey = getCookie('apikey');

  function renderLoggedOut(target) {
    target.innerHTML =
      '<a href="/auth/github" class="flex items-center gap-1.5 bg-gradient-premium hover:opacity-90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all whitespace-nowrap">' +
      '<i class="fab fa-github text-sm"></i><span>Login</span></a>';
  }

  function renderLoggedIn(target, user) {
    const avatar = escapeHtml(user.avatar_url);
    const displayName = escapeHtml(user.name || user.username);
    const username = escapeHtml(user.username);
    const apikey = escapeHtml(user.apikey);

    target.innerHTML =
      '<div class="relative">' +
      '<button type="button" onclick="document.getElementById(\'authProfileMenu\').classList.toggle(\'hidden\')" class="flex items-center">' +
      '<img src="' + avatar + '" alt="" class="w-7 h-7 rounded-full border border-neutral-dark">' +
      '</button>' +
      '<div id="authProfileMenu" class="hidden absolute right-0 mt-2 w-60 bg-[#000000] border border-neutral-dark rounded-lg shadow-2xl z-[70] p-3 text-xs">' +
      '<div class="text-white font-semibold truncate">' + displayName + '</div>' +
      '<div class="text-gray-500 truncate mb-2">@' + username + '</div>' +
      '<div class="text-gray-500 mb-1">Your API key</div>' +
      '<div class="flex items-center gap-1 mb-3">' +
      '<input readonly value="' + apikey + '" onclick="this.select()" class="flex-1 min-w-0 bg-[#000000] border border-neutral-dark rounded px-2 py-1 text-white text-[11px]">' +
      '<button type="button" title="Copy" onclick="navigator.clipboard && navigator.clipboard.writeText(\'' + apikey + '\')" class="text-premium-blue hover:text-premium-purple flex-shrink-0">' +
      '<span class="material-icons text-sm">content_copy</span></button>' +
      '</div>' +
      '<a href="/auth/logout" class="block text-center text-red-400 hover:text-red-300 border-t border-neutral-dark pt-2">Logout</a>' +
      '</div>' +
      '</div>';
  }

  async function renderAuthWidget() {
    const target = document.getElementById('authWidget');
    if (!target) return;

    if (!window.__apikey) {
      renderLoggedOut(target);
      return;
    }

    try {
      const res = await fetch('/api/profile?apikey=' + encodeURIComponent(window.__apikey));
      const data = await res.json();
      if (!res.ok || !data || !data.status) throw new Error('session invalid');
      renderLoggedIn(target, data.user);
    } catch (err) {
      clearCookie('apikey');
      window.__apikey = '';
      renderLoggedOut(target);
    }
  }

  document.addEventListener('DOMContentLoaded', renderAuthWidget);
})();
