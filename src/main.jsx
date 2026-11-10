import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { LazyMotion, MotionConfig } from "framer-motion";
import "./styles.css";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import ErrorNotice from "./components/ErrorNotice.jsx";

const loadMotionFeatures = () =>
  import("./lib/motionFeatures.js").then((mod) => mod.default);

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Features load in a separate chunk; strict guards against full motion.* imports sneaking back in. */}
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        {/* Last resort: anything the per-topic boundary inside App can't catch. */}
        <ErrorBoundary
          fallback={() => (
            <ErrorNotice message="Something went wrong. Reload the page to try again." />
          )}
        >
          <App />
        </ErrorBoundary>
      </MotionConfig>
    </LazyMotion>
  </StrictMode>,
);
