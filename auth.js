
const API_URL = "http://localhost:5000/api/users";

// REGISTER FUNCTION
document.getElementById("register-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim().toLowerCase();
    const password = document.getElementById("register-password").value;

    if (!name || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    if (password.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
    }

    try {

        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Registration failed.");
            return;
        }

        alert("Registration successful! Please login.");

        document.getElementById("register-form").reset();
        document.getElementById("login-email").value = email;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {

        console.error("Registration Error:", error);
        alert("Unable to connect to server. Please try again.");

    }
});


// LOGIN FUNCTION
document.getElementById("login-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    if (!email || !password) {
        alert("Please enter email and password.");
        return;
    }

    try {

        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Invalid email or password.");
            return;
        }

        // SAVE CUSTOMER JWT TOKEN
        sessionStorage.setItem("shopEaseUserToken", data.token);

        // SAVE CUSTOMER DETAILS
        localStorage.setItem("shopEaseLoggedInUser", JSON.stringify({
            id: data.user.id,
            name: data.user.name,
            email: data.user.email
        }));

        alert("Welcome " + data.user.name + "! Login successful.");

        window.location.href = "index.html";

    } catch (error) {

        console.error("Login Error:", error);
        alert("Unable to connect to server. Please try again.");

    }
});
