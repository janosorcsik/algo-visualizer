import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { LazyMotion, MotionConfig, domMax } from "framer-motion";
import "./styles.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* domMax: layout/layoutId projection is used; strict guards against full motion.* imports sneaking back in. */}
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </LazyMotion>
  </StrictMode>,
);
