import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import Home from "./pages/Home";
import { store } from "./store";
import "./styles/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <Home />
    </Provider>
  </React.StrictMode>,
);
