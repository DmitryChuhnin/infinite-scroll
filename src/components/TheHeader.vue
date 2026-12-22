<template>
  <header class="header">
    <h1 class="header__logo">Findly</h1>
    <p class="header__intro">
      <strong class="header__lead">An endless feed of contacts.</strong>
      Scroll through the profiles and copy any email.
    </p>
  </header>
</template>

<style scoped>
  .header {
    display: flex;
    gap: 16px 32px;
    align-items: center;
    justify-content: space-between;
    min-height: 76px;
    margin: 0 var(--page-gutter);
    padding-block: 12px;
    border-bottom: 1px solid var(--color-hairline);

    @media (width < 360px) {
      flex-wrap: wrap;
      align-content: center;
      gap: 8px 32px;
    }
  }

  .header__logo {
    display: inline-flex;
    flex-shrink: 0;
    gap: 9px;
    align-items: center;
    color: var(--color-title);
    font: 700 38px/0.98 var(--font-display);
    letter-spacing: -0.083em;

    &::before {
      content: '';
      width: 28px;
      height: 25px;
      background: url('@/assets/images/mark.svg') no-repeat center / contain;
    }
  }

  .header__intro {
    max-width: 22rem;
    font-size: 12px;
    line-height: 1.43;
  }

  .header__lead {
    display: block;
    color: var(--color-title);
    font-weight: 610;
  }
</style>
