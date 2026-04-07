import React, { Component } from "react";
import { Navigate } from "react-router-dom";

class Login extends Component {
  state = {
    username: "",
    password: "",
    errorMsg: "",
    redirect: false,
  };

  loginButtonClick = async () => {   // ❗ remove (e)
    const { username, password } = this.state;

    if (!username || !password) {
      this.setState({ errorMsg: "Enter all fields" });
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.text();

      if (res.ok) {
        localStorage.setItem("username", username);
        this.setState({ redirect: true, errorMsg: "" });
      } else {
        this.setState({ errorMsg: data });
      }
    } catch (err) {
      console.log(err);
      this.setState({ errorMsg: "Server Error" });
    }
  };

  render() {
    const { username, password, errorMsg, redirect } = this.state;

    if (redirect) return <Navigate to="/home" />;

    return (
      <div> {/* ❗ form remove chesam */}
        <h1>Login</h1>

        <input
          placeholder="Username"
          value={username}
          onChange={(e) => this.setState({ username: e.target.value })}
        />

        <br />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => this.setState({ password: e.target.value })}
        />

        <br />

        <button onClick={this.loginButtonClick}>Login</button> {/* ❗ change */}

        {errorMsg && <p style={{ color: "red" }}>{errorMsg}</p>}
      </div>
    );
  }
}

export default Login;