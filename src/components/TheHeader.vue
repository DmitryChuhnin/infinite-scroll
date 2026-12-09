<template>
  <header class="header">
    <div class="header__logo">
      <img
        src="@/assets/images/header.webp"
        alt="Logo Findly"
      />
    </div>
  </header>
</template>

<style scoped>
  .header {
    width: 100%;
    overflow: hidden;
  }

  .header__logo {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;

    img {
      width: 100%;
      height: auto;
      max-width: none;
      display: block;

      @media (width <= 900px) {
        width: 146%;
      }

      @media (width <= 700px) {
        width: 300%;
      }
    }
  }
</style>
