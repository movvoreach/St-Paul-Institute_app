<template>
  <div class="university-auth-page">
    <header class="university-auth-header">
      <router-link to="/" aria-label="St. Paul Institute login">
        <img src="/images/SPI-logo-landscape.png" alt="St. Paul Institute" />
      </router-link>
    </header>

    <main class="university-auth-main">
      <section class="university-auth-content" aria-label="University account access">
        <router-view />
      </section>
    </main>
  </div>
</template>

<style>
.university-auth-page {
  min-height: 100vh;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #172033;
}

.university-auth-header {
  height: 236px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f8ff;
}

.university-auth-header a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.university-auth-header img {
  display: block;
  width: min(290px, 72vw);
  height: auto;
  object-fit: contain;
}

.university-auth-main {
  min-height: calc(100vh - 236px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 50px 20px 56px;
  background: #eeeeee;
}

.university-auth-content {
  width: 100%;
  max-width: 350px;
}

.login-form-wrap { width: 100%; }
.login-form { display: flex; flex-direction: column; gap: 19px; }
.login-field {
  height: 55px; display: flex; align-items: center; gap: 12px; padding: 0 14px;
  border: 1px solid #c5c5c5; border-radius: 7px; background: #fff;
  box-shadow: 0 1px 2px rgb(15 23 42 / 5%);
  transition: border-color 150ms ease, box-shadow 150ms ease;
}
.login-field:focus-within { border-color: #00834d; box-shadow: 0 0 0 3px rgb(0 131 77 / 12%); }
.login-field.has-error { border-color: #dc2626; }
.login-field-icon { width: 17px; height: 17px; flex: none; color: #45566b; }
.login-field-divider { width: 1px; height: 27px; flex: none; background: #d6d6d6; }
.login-field input {
  width: 100%; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent;
  color: #1f2937; font: inherit; font-size: 15px;
}
.login-field input::placeholder { color: #9ca3af; opacity: 1; }
.login-field-error { margin: -13px 2px -8px; color: #b91c1c; font-size: 12px; }
.login-submit {
  min-height: 55px; display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 0 20px; border: 0; border-radius: 7px; background: #008247;
  box-shadow: 0 3px 5px rgb(0 0 0 / 20%); color: #fff; font: inherit; font-size: 18px;
  font-weight: 600; cursor: pointer; transition: background 150ms ease, transform 150ms ease;
}
.login-submit:hover:not(:disabled) { background: #006e3c; }
.login-submit:active:not(:disabled) { transform: translateY(1px); }
.login-submit:disabled { cursor: wait; opacity: .75; }
.login-forgot {
  width: fit-content; display: flex; align-items: center; justify-content: center; gap: 9px;
  margin: 39px auto 0; color: #087c50; font-size: 14px; text-decoration: none;
}
.login-forgot:hover { text-decoration: underline; }

@media (max-width: 640px) {
  .university-auth-header {
    height: 180px;
  }

  .university-auth-main {
    min-height: calc(100vh - 180px);
    padding-top: 42px;
  }
}

@media (max-width: 480px) {
  .login-submit { font-size: 16px; }
  .login-forgot { font-size: 13px; }
}
</style>
