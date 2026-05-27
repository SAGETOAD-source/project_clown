const style = document.createElement('style');
style.textContent = `
  #ntp-footer,
  #customization-menu,
  .customize-chrome-button,
  ntp-app::part(footer) {
    display: none !important;
  }
`;
document.documentElement.appendChild(style);