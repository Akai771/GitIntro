import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/home";
import Templates from "./pages/templates";
import Editor from "./pages/editor";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { ThemeProvider } from "./components/theme-provider";
import ErrorPage from "./pages/error";

// The editor is a full-height workspace; a footer under it would only add a second scrollbar
function SiteFooter() {
  return useLocation().pathname.startsWith("/editor") ? null : <Footer />;
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <Router>
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/templates" element={<Templates />} />
              <Route path="/editor/:templateId" element={<Editor />} />

              <Route path="*" element={<ErrorPage />} />
            </Routes>
          </main>
          <SiteFooter />
        </div>
      </Router>
    </ThemeProvider>
  );
}
