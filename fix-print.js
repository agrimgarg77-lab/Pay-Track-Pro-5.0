(function () {
  const oldOpen = window.open;
  window.open = function (url, name, features) {
    // If site tries to open a blank popup just for printing
    if (!url || url === 'about:blank' || url === '') {
      setTimeout(() => window.print(), 300); // call print directly
      return { close: () => {} }; // fake window so code doesn’t break
    }
    return oldOpen.apply(this, arguments);
  };
})();
