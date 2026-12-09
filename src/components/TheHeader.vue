<template>
  <header class="header">
    <h1 class="header__title">
      <img
        class="header__logo"
        src="@/assets/images/header.webp"
        alt="Findly"
        width="2560"
        height="423"
      />
    </h1>
  </header>
</template>

<style scoped>
  .header {
    overflow: hidden;
  }

  .header__title {
    display: flex;
    justify-content: center;
  }

  .header__logo {
    flex-shrink: 0;
    width: 100%;
    height: auto;

    @media (width <= 900px) {
      width: 146%;
    }

    @media (width <= 700px) {
      width: 300%;
    }
  }
</style>
