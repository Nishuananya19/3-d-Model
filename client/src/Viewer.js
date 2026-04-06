import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

const Viewer = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const loaderRef = useRef(new GLTFLoader());

  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState(null);

  useEffect(() => {
    const mount = mountRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xaaaaaa);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(5, 5, 5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(10, 10, 10);
    scene.add(dirLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const grid = new THREE.GridHelper(10, 10);
    scene.add(grid);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
    controls.enablePan = true;
    controlsRef.current = controls;

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    fetchModels();

    return () => {
      renderer.dispose();
      if (mount && renderer.domElement) mount.removeChild(renderer.domElement);
    };
  }, []);

  const fetchModels = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/model/my-models", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setModels(data.data || []);
  };

  const clearScene = () => {
    const scene = sceneRef.current;
    const objectsToRemove = scene.children.filter(
      (c) => !(c instanceof THREE.Light)
    );

    objectsToRemove.forEach((obj) => scene.remove(obj));
  };

  const loadModel = (item) => {
    if (!item || !item.filePath) {
      console.error("Invalid model data:", item);
      return;
    }

    setSelectedModel(item);

    const url = `http://localhost:5000/${item.filePath}`;

    loaderRef.current.load(
      url,
      (gltf) => {
        clearScene();

        const model = gltf.scene;

        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        model.position.sub(center);

        const maxAxis = Math.max(size.x, size.y, size.z);
        const scale = maxAxis > 0 ? 5 / maxAxis : 1;
        model.scale.setScalar(scale);

        sceneRef.current.add(model);

        // const camDist = maxAxis * 2 || 5;
        // cameraRef.current.position.set(camDist, camDist, camDist);
        // cameraRef.current.lookAt(0, 0, 0);
// Apply saved camera if exists
if (item.camera) {
  cameraRef.current.position.set(
    item.camera.position.x,
    item.camera.position.y,
    item.camera.position.z
  );

  controlsRef.current.target.set(
    item.camera.target.x,
    item.camera.target.y,
    item.camera.target.z
  );
} else {
  // Default camera
  const camDist = maxAxis * 2 || 5;
  cameraRef.current.position.set(camDist, camDist, camDist);
  controlsRef.current.target.set(0, 0, 0);
}

controlsRef.current.update();
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      },
      undefined,
      (error) => console.error(error)
    );
  };

  const handleUpload = async (file) => {
    if (!file) return;

    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://localhost:5000/api/model/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await res.json();

    if (data.data?.filePath) {
      await fetchModels();
      loadModel(data.data);
    }
  };

  const saveCamera = async () => {
    if (!selectedModel || !selectedModel._id) {
      alert("Select a model first");
      console.error("selectedModel:", selectedModel);
      return;
    }

    const cam = cameraRef.current;
    const controls = controlsRef.current;
    const token = localStorage.getItem("token");

    const res = await fetch(
      `http://localhost:5000/api/model/save-camera/${selectedModel._id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          position: cam.position,
          target: controls.target,
        }),
      }
    );

    const data = await res.json();
    console.log(data);
    alert("Camera saved!");
  };
const deleteModel = async (id) => {
  const token = localStorage.getItem("token");

  await fetch(`http://localhost:5000/api/model/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  fetchModels();
};
  return (
    <div style={{ display: "flex" }}>
      <div style={{ width: "250px", padding: "10px", background: "#eee" }}>
        <h3>Models</h3>

        <button onClick={saveCamera}>Save Camera</button>
{models.map((item) => (
  <div key={item._id} style={{ marginBottom: "10px" }}>
    
    <button onClick={() => loadModel(item)}>
      {item.fileName}
    </button>

    <button
      onClick={() => deleteModel(item._id)}
      style={{ marginLeft: "10px", color: "red" }}
    >
      Delete
    </button>

  </div>
))}
        <input
          type="file"
          accept=".glb"
          onChange={(e) => handleUpload(e.target.files[0])}
        />

        {models.map((item) => (
          <div
  key={item._id}
  style={{
    marginBottom: "10px",
    padding: "8px",
    cursor: "pointer",
    background:
      selectedModel?._id === item._id ? "#d3d3d3" : "#fff",
    borderRadius: "5px",
  }}
>
            <button onClick={() => loadModel(item)}>
              {item.fileName}
            </button>
          </div>
        ))}
      </div>

      <div
        ref={mountRef}
        style={{ width: "calc(100vw - 250px)", height: "100vh" }}
      />
    </div>
  );
};

export default Viewer;