document.addEventListener('DOMContentLoaded', function() {
  console.log("Script loaded and DOM ready!");


  //search bar functionality
  const allButtons = document.querySelectorAll('.searchBtn');
  const searchBar = document.querySelector('.searchBar');
  const searchInput = document.getElementById('searchInput');
  const searchClose = document.getElementById('searchClose');

  if (allButtons && searchBar && searchInput && searchClose) {
    allButtons.forEach(btn => {
      btn.addEventListener('click', function() {
        searchBar.style.visibility = 'visible';
        searchBar.classList.add('open');
        this.setAttribute('aria-expanded', 'true');
        searchInput.focus();
      });
    });

    searchClose.addEventListener('click', function() {
      searchBar.style.visibility = 'hidden';
      searchBar.classList.remove('open');
      this.setAttribute('aria-expanded', 'false');
    });
  }

 
  //function to validate registration form
  function addFormValidation(formId, usernameId, passwordId, errorId) {
    const form = document.getElementById(formId);
    if (!form) return;

    const usernameInput = document.getElementById(usernameId);
    const passwordInput = document.getElementById(passwordId);
    const errorMsg = document.getElementById(errorId);

    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

    form.addEventListener('submit', (e) => {
      const usernameVal = usernameInput.value.trim();
      const passwordVal = passwordInput.value;

      let errors = [];

      if (!usernameRegex.test(usernameVal)) {
        errors.push('Username must be 3–20 characters, letters/numbers/_ only');
      }

      if (!passwordVal || passwordVal.length < 6) {
        errors.push('Password must be at least 6 characters');
      }

      if (errors.length > 0) {
        e.preventDefault(); // to stop form submission
        errorMsg.textContent = errors.join(' | ');
      } else {
        errorMsg.textContent = '';
      }
    });
  }

  
  // applying validation on both admin registration form and standard user registration form
  addFormValidation('adminRegisterForm', 'username', 'password', 'errorMsg');
  addFormValidation('standardUserRegisterForm', 'standardUsername', 'standardUserPassword', 'standardUserErrorMsg');

  // inline comment edit toggle
  document.querySelectorAll('.comment-edit-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const commentItem = btn.closest('.comment-item');
      const commentText = commentItem && commentItem.querySelector('.comment-text');
      const editForm = commentItem && commentItem.querySelector('.comment-edit-form');
      if (!editForm) return;

      const isHidden = editForm.hasAttribute('hidden');
      if (isHidden) {
        if (commentText) commentText.setAttribute('hidden', '');
        editForm.removeAttribute('hidden');
        btn.textContent = 'Cancel';
        btn.setAttribute('aria-expanded', 'true');
        const textarea = editForm.querySelector('textarea');
        if (textarea) textarea.focus();
      } else {
        editForm.setAttribute('hidden', '');
        if (commentText) commentText.removeAttribute('hidden');
        btn.textContent = 'Edit';
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });
});
