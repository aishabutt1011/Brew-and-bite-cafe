// Brew and Bites Cafe - FINAL MODIFIED script.js (with Auth and Redirect Logic)

// --- GLOBAL DATA (for Order Page) ---
const itemPrices = {
  latte: { name: "Latte", price: 4.5 },
  cappuccino: { name: "Cappuccino", price: 4.0 },
  chai: { name: "Chai Latte", price: 4.75 },
  croissant: { name: "Croissant", price: 3.0 },
  muffin: { name: "Blueberry Muffin", price: 3.5 },
};
let cart = JSON.parse(localStorage.getItem("brewAndBitesCart")) || [];

// Helper function to show simple message
function showMessage(form, message, isSuccess = false) {
  let msgDiv = form.querySelector(".form-message");
  if (!msgDiv) {
    msgDiv = document.createElement("div");
    msgDiv.className = "form-message";
    form.prepend(msgDiv);
  }
  msgDiv.textContent = message;
  msgDiv.style.color = isSuccess ? "green" : "red";
  msgDiv.style.marginBottom = "15px";
  msgDiv.style.textAlign = "center";
  setTimeout(() => {
    msgDiv.textContent = "";
  }, 5000);
}

// --- AUTHENTICATION FUNCTIONS (Updated for Logic) ---

// 1. LOGIN Handler
async function handleLogin(event) {
  event.preventDefault();
  const form = event.target;
  const email = form.querySelector("#email").value;
  const password = form.querySelector("#password").value;
  const button = form.querySelector("button");

  if (!email || !password) {
    showMessage(form, "Email and Password are required.");
    return;
  }

  button.textContent = "Logging in...";
  button.disabled = true;

  try {
    // !!! REPLACE with your actual backend URL !!!
    const response = await fetch("http://localhost:3000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      // Success: Login successful
      showMessage(form, "Login Successful! Redirecting...", true);
      localStorage.setItem("userToken", data.token);
      localStorage.setItem("isAuthenticated", "true");

      setTimeout(() => {
        window.location.href = "home.html"; // Redirect to home page
      }, 1000);
    } else {
      // Failure: Check specific backend errors
      const errorMessage =
        data.message || "Login failed. Check your credentials.";

      if (errorMessage.includes("user not found")) {
        // **USER NOT FOUND LOGIC**
        showMessage(form, "Account not found. Please Sign Up first.");
      } else {
        showMessage(form, errorMessage);
      }
    }
  } catch (error) {
    console.error("Login API error:", error);
    showMessage(
      form,
      "Could not connect to the server. Please try again later."
    );
  } finally {
    button.textContent = "Login";
    button.disabled = false;
  }
}

// 2. SIGN UP Handler
async function handleSignup(event) {
  event.preventDefault();
  const form = event.target;
  const fullName = form.querySelector("#name").value;
  const email = form.querySelector("#email").value;
  const password = form.querySelector("#password").value;
  const confirmPassword = form.querySelector("#confirm-password").value;
  const button = form.querySelector("button");

  // Client-side Validation
  if (!fullName || !email || !password || !confirmPassword) {
    showMessage(form, "All fields are required.");
    return;
  }
  if (password !== confirmPassword) {
    showMessage(form, "Passwords do not match.");
    return;
  }

  button.textContent = "Signing up...";
  button.disabled = true;

  try {
    // !!! REPLACE with your actual backend URL !!!
    const response = await fetch("http://localhost:3000/api/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fullName, email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      // **SIGNUP SUCCESSFUL: Redirect to Login**
      showMessage(
        form,
        "Account created successfully! Redirecting to Login...",
        true
      );

      setTimeout(() => {
        window.location.href = "Login.html"; // Redirect to Login page
      }, 1500);
    } else {
      // Failure: e.g., user already exists
      showMessage(
        form,
        data.message || "Sign up failed. User may already exist."
      );
    }
  } catch (error) {
    console.error("Signup API error:", error);
    showMessage(
      form,
      "Could not connect to the server. Please try again later."
    );
  } finally {
    button.textContent = "Signup";
    button.disabled = false;
  }
}

// --- ORDER PAGE FUNCTIONS (Completely Fixed Cart Logic) ---

// Check if we are on the order page before initializing cart
if (document.querySelector(".order-card")) {
  const itemPrices = {
    latte: { name: "Latte", price: 4.5 },
    cappuccino: { name: "Cappuccino", price: 4.0 },
    chai: { name: "Chai Latte", price: 4.75 },
    croissant: { name: "Croissant", price: 3.0 },
    muffin: { name: "Blueberry Muffin", price: 3.5 },
  };

  // Global cart variable
  let cart = [];

  function updateCartDisplay() {
    console.log("Updating cart display...", cart);
    
    const cartMessages = document.getElementById("cartItems");
    const cartTotalSpan = document.getElementById("cartTotal");
    const cartCountSpan = document.getElementById("cartCount");
    const checkoutBtn = document.querySelector(".btn-checkout");

    if (!cartMessages || !cartTotalSpan || !cartCountSpan || !checkoutBtn) {
      console.log("Cart elements not found");
      return;
    }

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);

    console.log("Cart total:", total, "Count:", count);

    cartTotalSpan.textContent = total.toFixed(2);
    cartCountSpan.textContent = count;

    if (count === 0) {
      cartMessages.innerHTML =
        '<p style="font-style: italic; color: var(--color-text-light);">Your cart is empty.</p>';
      checkoutBtn.disabled = true;
      checkoutBtn.style.opacity = "0.6";
      checkoutBtn.style.cursor = "not-allowed";
    } else {
      cartMessages.innerHTML = cart
        .map(
          (item) =>
            `<div class="cart-line-item">${item.name} x ${
              item.quantity
            } <span>($${(item.price * item.quantity).toFixed(2)})</span></div>`
        )
        .join("");
      checkoutBtn.disabled = false;
      checkoutBtn.style.opacity = "1";
      checkoutBtn.style.cursor = "pointer";
    }
    
    // Cart ko localStorage mein save karo
    localStorage.setItem("brewAndBitesCart", JSON.stringify(cart));
    console.log("Cart saved to localStorage:", cart);
  }

  function addItemToCart(itemKey) {
    console.log("Adding item to cart:", itemKey);
    
    const itemData = itemPrices[itemKey];
    if (!itemData) {
      console.log("Item not found:", itemKey);
      return;
    }
    
    const existingItem = cart.find((item) => item.key === itemKey);

    if (existingItem) {
      existingItem.quantity++;
      console.log("Increased quantity:", existingItem);
    } else {
      cart.push({
        key: itemKey,
        name: itemData.name,
        price: itemData.price,
        quantity: 1,
      });
      console.log("Added new item to cart");
    }
    updateCartDisplay();
  }

  function clearCart() {
    console.log("Clearing cart...");
    cart = [];
    localStorage.removeItem("brewAndBitesCart");
    updateCartDisplay();
  }

  function initOrderPage() {
    console.log("Initializing order page...");
    
    if (!document.querySelector(".order-card")) return;

    // Page load pe cart ko localStorage se load karo
    const savedCart = localStorage.getItem("brewAndBitesCart");
    console.log("Saved cart from localStorage:", savedCart);
    
    if (savedCart) {
      try {
        cart = JSON.parse(savedCart);
        console.log("Cart loaded from localStorage:", cart);
      } catch (error) {
        console.error("Error parsing cart from localStorage:", error);
        cart = [];
      }
    } else {
      cart = [];
      console.log("No saved cart found, starting with empty cart");
    }

    // Clear existing event listeners
    document.querySelectorAll(".order-item button").forEach((button) => {
      const newButton = button.cloneNode(true);
      button.parentNode.replaceChild(newButton, button);
    });

    // Add fresh event listeners for Add buttons
    document.querySelectorAll(".order-item button").forEach((button) => {
      button.addEventListener("click", (e) => {
        e.preventDefault();
        const itemKey = e.currentTarget.getAttribute("data-item");
        addItemToCart(itemKey);
      });
    });

    // Checkout button ke liye event listener
    const checkoutBtn = document.querySelector(".btn-checkout");
    if (checkoutBtn) {
      // Pehle existing listeners hatao
      checkoutBtn.replaceWith(checkoutBtn.cloneNode(true));
      
      // Phir naya listener lagao
      document.querySelector(".btn-checkout").addEventListener("click", handleCheckout);
    }

    // Clear cart button (agar chahiye toh)
    const clearCartBtn = document.createElement("button");
    clearCartBtn.textContent = "Clear Cart";
    clearCartBtn.className = "btn";
    clearCartBtn.style.marginTop = "10px";
    clearCartBtn.style.backgroundColor = "#ff4444";
    clearCartBtn.addEventListener("click", clearCart);
    
    // Clear cart button ko cart summary ke andar add karo
    const cartSummary = document.querySelector(".cart-summary");
    if (cartSummary && !document.querySelector(".clear-cart-btn")) {
      clearCartBtn.className = "btn clear-cart-btn";
      cartSummary.appendChild(clearCartBtn);
    }

    // Initial cart display
    updateCartDisplay();
    console.log("Order page initialization complete");
  }

  // Checkout handler function
  async function handleCheckout(event) {
    event.preventDefault();
    
    console.log("Checkout clicked", cart);
    
    // Agar cart empty hai toh kuch na karo
    if (cart.length === 0) {
      alert("Your cart is empty. Please add some items first.");
      return;
    }

    // Agar user logged in nahi hai
    if (!localStorage.getItem("isAuthenticated")) {
      alert("Please login to complete your order.");
      window.location.href = "Login.html";
      return;
    }

    const orderData = {
      userId: localStorage.getItem("userId"),
      items: cart,
      totalAmount: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      timestamp: new Date().toISOString()
    };

    try {
      // !!! REPLACE with your actual backend URL !!!
      const response = await fetch("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        alert("Order Placed Successfully! Thank you for your order.");
        
        // Cart ko clear karo
        clearCart();
        
        // User ko home page par redirect karo
        setTimeout(() => {
          window.location.href = "index.html";
        }, 2000);
      } else {
        const errorData = await response.json();
        alert(`Failed to place order: ${errorData.message || "Please try again"}`);
      }
    } catch (error) {
      console.error("Checkout error:", error);
      
      // Agar backend unavailable hai toh demo success message show karo
      if (error.message.includes("Failed to fetch")) {
        alert("Order Placed Successfully! (Demo Mode)\n\nNote: Backend server is not running, but in a real scenario your order would be processed.");
        
        // Cart clear karo demo mode mein bhi
        clearCart();
      } else {
        alert("Server error. Could not place order. Please try again later.");
      }
    }
  }

  // Initialize the order page immediately
  initOrderPage();
}
// initApp() mein isko call karein: initCheckout();

// script.js mein naya function add karein
// script.js file mein istemal karne ke liye updated handleContactSubmit function

async function handleContactSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const name = form.querySelector("#name").value;
  const email = form.querySelector("#email").value;
  // Naya field shamil kiya gaya: Subject
  const subject = form.querySelector("#subject").value;
  const message = form.querySelector("#message").value;

  if (!name || !email || !subject || !message) {
    alert("Please fill in all fields.");
    return;
  }

  // FormData mein Subject ko shamil kiya
  const formData = { name, email, subject, message };
  const button = form.querySelector("button");
  button.textContent = "Sending...";
  button.disabled = true;

  try {
    // !!! REPLACE with your actual backend URL !!!
    const response = await fetch("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (response.ok) {
      alert("Thank you! Your message has been sent successfully.");
      form.reset(); // Form clear karein
    } else {
      const errorData = await response.json();
      alert(`Failed to send message: ${errorData.message || "Server error"}`);
    }
  } catch (error) {
    console.error("Contact form error:", error);
    alert("Server connection error. Please try calling instead.");
  } finally {
    button.textContent = "Send Message";
    button.disabled = false;
  }
}
// script.js file mein kahin bhi yeh function add karein
function initContactPage() {
  const contactForm = document.querySelector("#contactFormMain");
  if (contactForm) {
    // Humne pehle onsubmit HTML mein laga diya tha, lekin yahan bhi check kar lete hain
    contactForm.removeEventListener("submit", handleContactSubmit);
    contactForm.addEventListener("submit", handleContactSubmit);
  }
}

function initApp() {
  initTheme();

  // Order page initialize karo agar order page pe hain
  if (document.querySelector(".order-card")) {
    initOrderPage();
  }

  initContactPage();

  // Attach Login form handler
  const loginForm = document.querySelector("body .wrap .container form");
  if (
    loginForm &&
    loginForm.querySelector("#password") &&
    !loginForm.querySelector("#confirm-password")
  ) {
    loginForm.removeEventListener("submit", handleLogin);
    loginForm.addEventListener("submit", handleLogin);
  }

  // Attach Sign Up form handler
  const signupForm = document.querySelector("body .wrap .container form");
  if (signupForm && signupForm.querySelector("#confirm-password")) {
    signupForm.removeEventListener("submit", handleSignup);
    signupForm.addEventListener("submit", handleSignup);
  }
}

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    console.log("Page restored from cache. Re-initializing.");
  }
  initApp();
});
