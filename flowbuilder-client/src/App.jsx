import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Canvas from "./components/Canvas";
import PropertyInspector from "./components/PropertyInspector";
import LiveCodePanel from "./components/LiveCodePanel";

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const loadedProject = location.state?.projectData;

  // NEW ARCHITECTURE: Dictionary of routes mapping to element arrays
  const [siteData, setSiteData] = useState(
    loadedProject || {
      _id: null,
      projectName: "Untitled Project",
      routes: { "/": [] }, // Default home route
    },
  );

  const [activeRoute, setActiveRoute] = useState("/");
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const currentElements = siteData.routes[activeRoute] || [];

  // Keyboard Deletion
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedElementId) {
        const activeTag = document.activeElement.tagName;
        if (
          activeTag === "INPUT" ||
          activeTag === "TEXTAREA" ||
          activeTag === "SELECT"
        )
          return;

        setSiteData((prev) => ({
          ...prev,
          routes: {
            ...prev.routes,
            [activeRoute]: prev.routes[activeRoute].filter(
              (el) => el.id !== selectedElementId,
            ),
          },
        }));
        setSelectedElementId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedElementId, activeRoute]);

  const saveProjectToDB = async () => {
    if (!userId) return alert("❌ You must be logged in to save projects.");
    try {
      const response = await fetch("http://localhost:5000/api/project/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: siteData._id,
          projectName: siteData.projectName,
          routes: siteData.routes, // Saving the whole route map
          userId: userId,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setSiteData((prev) => ({ ...prev, _id: data.project._id }));
        alert(`✅ Project "${siteData.projectName}" saved successfully!`);
      }
      // eslint-disable-next-line no-unused-vars
    } catch (error) {
      alert("❌ Failed to save project to server.");
    }
  };

  const addElement = (type) => {
    const newElement = {
      id: `el_${Date.now()}`,
      type,
      content: type === "button" ? "Click Me" : `New ${type}`,
      x: 50,
      y: 50,
      color: type === "button" ? "#ffffff" : "#000000",
      fontSize: 20,
      linkUrl: "",
    };
    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: [...(prev.routes[activeRoute] || []), newElement],
      },
    }));
  };

  // ROUTE MANAGER FUNCTION
  const createNewRoute = () => {
    const routeName = prompt(
      "Enter new route path (e.g., /about, /contact):",
      "/",
    );
    if (!routeName || !routeName.startsWith("/"))
      return alert("Route must start with a '/'");
    if (siteData.routes[routeName]) return alert("Route already exists!");

    setSiteData((prev) => ({
      ...prev,
      routes: { ...prev.routes, [routeName]: [] },
    }));
    setActiveRoute(routeName);
  };

  return (
    <div className="grid grid-cols-[1fr_300px] h-screen w-screen overflow-hidden bg-[#1a1a1a] text-[#efefef] font-['Inter',sans-serif] select-none">
      {/* LEFT COLUMN (Main Editor Area) */}
      <div className="flex flex-col h-screen bg-[#2d2d2d] relative overflow-hidden">
        {/* HEADER */}
        <div className="h-[50px] bg-[#252525] border-b border-[#111] flex items-center justify-between px-5 shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-[#333] border border-[#555] text-[#ccc] hover:bg-[#444] hover:text-white w-8 h-8 flex items-center justify-center rounded-[4px] transition-colors cursor-pointer"
              title="Back to Dashboard"
            >
              <i className="fa-solid fa-arrow-left text-xs"></i>
            </button>
            <input
              type="text"
              value={siteData.projectName}
              onChange={(e) =>
                setSiteData((prev) => ({
                  ...prev,
                  projectName: e.target.value,
                }))
              }
              className="bg-transparent text-sm font-medium text-zinc-300 border-b border-transparent hover:border-[#555] focus:border-blue-500 outline-none w-48 px-1 py-0.5 transition-colors"
              placeholder="Name your project..."
            />
          </div>
        </div>

        {/* WORKSPACE FLEX CONTAINER (Tracker + Canvas) */}
        <div className="flex-1 flex overflow-hidden">
          {/* THE NEW LEFT ROUTE TRACKER */}
          <div className="w-48 bg-[#1e1e1e] border-r border-[#111] flex flex-col z-10 shadow-[4px_0_15px_rgba(0,0,0,0.1)]">
            <div className="p-3 flex justify-between items-center border-b border-[#333]">
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#888]">
                Routes
              </span>
              <button
                onClick={createNewRoute}
                className="text-[#888] hover:text-white text-sm transition-colors cursor-pointer"
                title="Add Route"
              >
                <i className="fa-solid fa-plus"></i>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {Object.keys(siteData.routes).map((route) => (
                <div
                  key={route}
                  onClick={() => {
                    setActiveRoute(route);
                    setSelectedElementId(null);
                  }}
                  className={`px-3 py-2 text-xs rounded-[4px] cursor-pointer transition-colors flex items-center gap-2
                    ${activeRoute === route ? "bg-[#2563eb] text-white font-medium" : "text-[#aaa] hover:bg-[#333] hover:text-white"}`}
                >
                  <i className="fa-solid fa-file-code opacity-50"></i> {route}
                </div>
              ))}
            </div>
          </div>

          {/* CANVAS AREA */}
          <div className="flex-1 overflow-auto p-[80px] flex justify-center items-start"></div>
          <Canvas
            elements={currentElements}
            setSiteData={setSiteData}
            activeRoute={activeRoute}
            selectedElementId={selectedElementId}
            setSelectedElementId={setSelectedElementId}
          />
        </div>

        {/* BOTTOM TOOLBAR */}
        <div className="h-[70px] bg-[#252525] border-t border-[#444] flex justify-between items-center px-5 shrink-0 z-10">
          <button
            onClick={saveProjectToDB}
            className="bg-[#333] text-[#ccc] border border-[#555] hover:bg-[#444] hover:text-white px-5 py-2 text-[12px] rounded-[4px] font-medium transition-colors shadow-sm cursor-pointer"
          >
            Save Project
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="bg-[#252525] text-[#e0e0e0] border-l border-[#111] flex flex-col h-screen overflow-hidden min-w-0 z-20 shadow-[-4px_0_15px_rgba(0,0,0,0.2)]">
        <Sidebar
          addElement={addElement}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
        <div className="flex-1 overflow-y-auto">
          {/* Passed activeRoute to Inspector */}
          <PropertyInspector
            elements={currentElements}
            setSiteData={setSiteData}
            selectedElementId={selectedElementId}
            activeRoute={activeRoute}
          />
        </div>
        {/* Pass entire siteData to compiler to build ZIP */}
        <LiveCodePanel siteData={siteData} activeRoute={activeRoute} />
      </div>
    </div>
  );
}
