class Product {
    constructor(id, name, price, category) {
      this.id = id;
      this.name = name;
      this.price = price;
      this.category = category;
    }
  }
  
  class ProductNode {
    constructor(product) {
      this.product = product;
      this.left = null;
      this.right = null;
    }
  }
  
  class ProductBST {
    constructor() {
      this.root = null;
    }
  
    insert(product) {
      if (this.search(product.id)) {
        console.warn("Produit déjà existant :", product.id);
        return;
      }
      this.root = this._insertNode(this.root, product);
    }
  
    _insertNode(node, product) {
      if (node === null) {
        return new ProductNode(product);
      }
  
      // J'utilise l'id comme clé car elle est unique
      // et permet une recherche rapide
      if (product.id < node.product.id) {
        node.left = this._insertNode(node.left, product);
      } else {
        node.right = this._insertNode(node.right, product);
      }
      return node;
    }
  
    search(id) {
      return this._searchNode(this.root, id);
    }
  
    _searchNode(node, id) {
      if (node === null) return null;
      if (node.product.id === id) return node.product;
  
      return id < node.product.id
        ? this._searchNode(node.left, id)
        : this._searchNode(node.right, id);
    }
  
    remove(id) {
      this.root = this._removeNode(this.root, id);
    }
  
    _removeNode(node, id) {
      if (!node) return null;
  
      if (id < node.product.id) {
        node.left = this._removeNode(node.left, id);
        return node;
      }
  
      if (id > node.product.id) {
        node.right = this._removeNode(node.right, id);
        return node;
      }
  
      // Cas 1 & 2 : un seul enfant ou aucun
      if (!node.left) return node.right;
      if (!node.right) return node.left;
  
      // Cas 3 : deux enfants
      let minNode = this._findMin(node.right);
      node.product = minNode.product;
      node.right = this._removeNode(node.right, minNode.product.id);
  
      return node;
    }
  
    _findMin(node) {
      while (node.left !== null) {
        node = node.left;
      }
      return node;
    }
  }
  
  // ================ //
  // STRUCTURES DE DONNÉES
  // ===========
  
  let categories = {};
  
  let products = [];
  
  let cart = [];
  
  let orders = [];
  
  let productTree = new ProductBST();
  
  // Au départ je voulais juste une pile,
  // mais ça ne permettait pas le redo
  let history = [];
  let historyIndex = -1;
  
  // Variable utilisée pour éviter les boucles lors du redo
  let skipSaveHistory = false;
  



  // =========================
  // CATEGORIES

  function addCategory(name) {
    if (!categories[name]) {
      categories[name] = { name, subcategories: [] };
      if (!skipSaveHistory) saveToHistory('addCategory', name);
      updateCategoriesDisplay();
      return true;
    }
    return false;
  }
  
  function addSubCategory(parent, sub) {
    if (
      categories[parent] &&
      !categories[parent].subcategories.includes(sub)
    ) {
      categories[parent].subcategories.push(sub);
      if (!skipSaveHistory) saveToHistory('addSubCategory', { parent, sub });
      updateCategoriesDisplay();
      return true;
    }
    return false;
  }
  

  // =========================
  // PRODUITS
  // =========================

  function addProduct(product) {
    if (!products.find(p => p.id === product.id)) {
      products.push(product);
      productTree.insert(product);
      if (!skipSaveHistory) saveToHistory('addProduct', product);
      updateProductsDisplay();
      return true;
    }
    return false;
  }
  
  function searchProductById(id) {
    return productTree.search(id);
  }
  
  function sortByPrice() {
    // Tri simple car products est déjà un tableau
    products.sort((a, b) => a.price - b.price);
    if (!skipSaveHistory) saveToHistory('sortByPrice', null);
    updateProductsDisplay();
  }
  
  function sortByName() {
    products.sort((a, b) => a.name.localeCompare(b.name));
    if (!skipSaveHistory) saveToHistory('sortByName', null);
    updateProductsDisplay();
  }
  


  // PANIER (PILE)
  // =========================
  function addToCart(id) {
    let product = searchProductById(id);
    if (product) {
      cart.push(product);
      if (!skipSaveHistory) saveToHistory('addToCart', id);
      updateCartDisplay();
      return true;
    }
    return false;
  }
  
  function removeFromCart() {
    if (cart.length > 0) {
      let removed = cart.pop();
      if (!skipSaveHistory) saveToHistory('removeFromCart', removed);
      updateCartDisplay();
      return removed;
    }
    return null;
  }
  
  // ================
  // COMMANDES (FILE)
  // ==============


  
  function addOrder(order) {
    orders.push(order);
    if (!skipSaveHistory) saveToHistory('addOrder', order);
    updateOrdersDisplay();
  }
  
  function processOrder() {
    if (orders.length > 0) {
      let order = orders.shift();
      if (!skipSaveHistory) saveToHistory('processOrder', order);
      updateOrdersDisplay();
      return order;
    }
    return null;
  }
  
  // =======================
  // HISTORIQUE
  function saveToHistory(action, data) {
    history = history.slice(0, historyIndex + 1);
    history.push({ action, data });
    historyIndex++;
  }
  
  function handleUndo() {
    if (historyIndex >= 0) {
      undoAction(history[historyIndex]);
      historyIndex--;
      updateAllDisplays();
    }
  }

  function handleRedo() {
    if (historyIndex < history.length - 1) {
      historyIndex++;
      skipSaveHistory = true;
      redoAction(history[historyIndex]);
      skipSaveHistory = false;
      updateAllDisplays();
    }
  }

  function undoAction(action) {
    switch (action.action) {
      case 'addCategory':
        delete categories[action.data];
        break;
      case 'addSubCategory':
        let parent = categories[action.data.parent];
        if (parent) {
          let index = parent.subcategories.indexOf(action.data.sub);
          if (index > -1) {
            parent.subcategories.splice(index, 1);
          }
        }
        break;
      case 'addProduct':
        products = products.filter(p => p.id !== action.data.id);
        productTree.remove(action.data.id);
        break;
      case 'addToCart':
        cart.pop();
        break;
      case 'removeFromCart':
        cart.push(action.data);
        break;
      case 'addOrder':
        orders.pop();
        break;
      case 'processOrder':
        orders.unshift(action.data);
        break;
    }
  }

  function redoAction(action) {
    switch (action.action) {
      case 'addCategory':
        addCategory(action.data);
        break;
      case 'addSubCategory':
        addSubCategory(action.data.parent, action.data.sub);
        break;
      case 'addProduct':
        addProduct(action.data);
        break;
      case 'addToCart':
        addToCart(action.data);
        break;
      case 'removeFromCart':
        removeFromCart();
        break;
      case 'addOrder':
        addOrder(action.data);
        break;
      case 'processOrder':
        processOrder();
        break;
    }
  }


  function displayCategoriesHierarchical() {
    let result = [];
    let catNames = Object.keys(categories);
    for (let i = 0; i < catNames.length; i++) {
      let cat = categories[catNames[i]];
      result.push(cat.name);
      if (cat.subcategories.length > 0) {
        for (let j = 0; j < cat.subcategories.length; j++) {
          result.push("  └─ " + cat.subcategories[j]);
        }
      }
    }
    return result;
  }

  function displayCategoriesAlphabetical() {
    let result = [];
    let catNames = Object.keys(categories);
    catNames.sort();
    for (let i = 0; i < catNames.length; i++) {
      let cat = categories[catNames[i]];
      result.push(cat.name);
      if (cat.subcategories.length > 0) {
        let sortedSubs = [...cat.subcategories].sort();
        for (let j = 0; j < sortedSubs.length; j++) {
          result.push("  └─ " + sortedSubs[j]);
        }
      }
    }
    return result;
  }

  function updateCategoriesDisplay() {
    let el = document.getElementById('categories-display');
    if (!el) return;

    let hier = displayCategoriesHierarchical();
    let alpha = displayCategoriesAlphabetical();

    el.innerHTML = '<h3>Hiérarchique:</h3><ul>' +
      hier.map(cat => '<li>' + cat + '</li>').join('') +
      '</ul><h3>Alphabétique:</h3><ul>' +
      alpha.map(cat => '<li>' + cat + '</li>').join('') + '</ul>';
  }

  function updateProductsDisplay() {
    let el = document.getElementById('products-display');
    if (!el) return;
    if (products.length === 0) {
      el.innerHTML = '<p>Aucun produit</p>';
      return;
    }
    el.innerHTML = '<ul>' + products.map(p =>
      `<li>ID: ${p.id} - ${p.name} (${p.price}€) - Catégorie: ${p.category}</li>`
    ).join('') + '</ul>';
  }

  function updateCartDisplay() {
    let el = document.getElementById('cart-display');
    if (!el) return;
    if (cart.length === 0) {
      el.innerHTML = '<p>Panier vide</p>';
      return;
    }
    let html = '<ul>';
    for (let i = cart.length - 1; i >= 0; i--) {
      let item = cart[i];
      html += '<li>' + item.name + ' (' + item.price + '€)</li>';
    }
    html += '</ul>';
    el.innerHTML = html;
  }

  function updateOrdersDisplay() {
    let el = document.getElementById('orders-display');
    if (!el) return;
    if (orders.length === 0) {
      el.innerHTML = '<p>Aucune commande en attente</p>';
      return;
    }
    let html = '<ul>';
    for (let i = 0; i < orders.length; i++) {
      html += '<li>' + orders[i] + '</li>';
    }
    html += '</ul>';
    el.innerHTML = html;
  }

  function updateHistoryDisplay() {
    let el = document.getElementById('history-display');
    if (!el) return;
    let count = historyIndex + 1;
    el.innerHTML = '<p>Actions: ' + count + ' / ' + history.length + '</p>';
  }

  function updateAllDisplays() {
    updateCategoriesDisplay();
    updateProductsDisplay();
    updateCartDisplay();
    updateOrdersDisplay();
    updateHistoryDisplay();
  }


  function handleAddCategory() {
    let input = document.getElementById('category-input');
    if (input && input.value.trim()) {
      addCategory(input.value.trim());
      input.value = '';
    }
  }

  function handleAddSubCategory() {
    let parentInput = document.getElementById('parent-category-input');
    let subInput = document.getElementById('subcategory-input');
    if (parentInput && subInput && parentInput.value.trim() && subInput.value.trim()) {
      addSubCategory(parentInput.value.trim(), subInput.value.trim());
      parentInput.value = '';
      subInput.value = '';
    }
  }

  function handleAddProduct() {
    let idInput = document.getElementById('product-id');
    let nameInput = document.getElementById('product-name');
    let priceInput = document.getElementById('product-price');
    let catInput = document.getElementById('product-category');

    if (idInput && nameInput && priceInput && catInput) {
      let id = parseInt(idInput.value);
      let price = parseFloat(priceInput.value);
      if (!isNaN(id) && !isNaN(price) && nameInput.value.trim()) {
        let product = new Product(id, nameInput.value.trim(), price, catInput.value.trim());
        addProduct(product);
        idInput.value = '';
        nameInput.value = '';
        priceInput.value = '';
        catInput.value = '';
      }
    }
  }

  function handleSearchProduct() {
    let input = document.getElementById('search-id');
    let resultDiv = document.getElementById('search-result');

    if (input && resultDiv) {
      let id = parseInt(input.value);
      if (!isNaN(id)) {
        let product = searchProductById(id);
        if (product) {
          resultDiv.innerHTML = '<p class="success">Produit trouvé: ' + product.name + ' (' + product.price + '€)</p>';
        } else {
          resultDiv.innerHTML = '<p class="error">Produit non trouvé</p>';
        }
      }
    }
  }

  function handleSortByPrice() {
    sortByPrice();
  }

  function handleSortByName() {
    sortByName();
  }

  function handleAddToCart() {
    let input = document.getElementById('cart-product-id');
    if (input) {
      let id = parseInt(input.value);
      if (!isNaN(id)) {
        if (addToCart(id)) {
          input.value = '';
        }
      }
    }
  }

  function handleRemoveFromCart() {
    removeFromCart();
  }

  function handleAddOrder() {
    let input = document.getElementById('order-input');
    if (input && input.value.trim()) {
      addOrder(input.value.trim());
      input.value = '';
    }
  }

  function handleProcessOrder() {
    processOrder();
  }

  // ======================== //
  // TEST MANUEL
  //====================
  window.addEventListener('DOMContentLoaded', () => {
    addCategory("Électronique");
    addCategory("Vêtements");
  
    addSubCategory("Électronique", "Ordinateurs");
    addSubCategory("Vêtements", "Hommes");
  
    addProduct(new Product(10, "PC Portable", 899, "Ordinateurs"));
    addProduct(new Product(5, "T-shirt", 19, "Hommes"));
    addProduct(new Product(20, "Smartphone", 699, "Électronique"));
  
    console.log("Recherche produit 10 :", searchProductById(10));
  
    sortByPrice();
    sortByName();
  
    addToCart(10);
    addToCart(5);
    removeFromCart();
  
    addOrder("Commande #1");
    addOrder("Commande #2");
    processOrder();
  
    history = [];
    historyIndex = -1;
    updateAllDisplays();
  });
  