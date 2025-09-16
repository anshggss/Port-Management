import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface ThreeSceneProps {
  className?: string;
}

const ThreeScene: React.FC<ThreeSceneProps> = ({ className }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x102d4a);
    
    // Add fog for depth
    scene.fog = new THREE.FogExp2(0x102d4a, 0.05);
    
    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      60, 
      mountRef.current.clientWidth / mountRef.current.clientHeight, 
      0.1, 
      1000
    );
    camera.position.set(20, 15, 20);
    camera.lookAt(0, 0, 0);
    
    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 1);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 15, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.right = 15;
    directionalLight.shadow.camera.left = -15;
    directionalLight.shadow.camera.top = 15;
    directionalLight.shadow.camera.bottom = -15;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    scene.add(directionalLight);
    
    // Port base (ground)
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x3c5e7a,
      roughness: 0.8,
      metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    // Water surrounding the port
    const waterGeometry = new THREE.PlaneGeometry(200, 200);
    const waterMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x3994cc,
      roughness: 0.3, 
      metalness: 0.6,
    });
    const water = new THREE.Mesh(waterGeometry, waterMaterial);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.1;
    scene.add(water);
    
    // Create a grid for the port
    const gridSize = 5;
    const gridSpacing = 5;
    const containers: THREE.Mesh[] = [];
    
    // Generate random container heights
    const createContainer = (x: number, z: number) => {
      // Randomly decide whether to have a container at this position
      if (Math.random() > 0.6) return;

      const stackHeight = Math.floor(Math.random() * 3) + 1;
      
      for (let y = 0; y < stackHeight; y++) {
        const containerGeometry = new THREE.BoxGeometry(4, 1, 2);
        const color = new THREE.Color().setHSL(
          Math.random() * 0.1 + 0.5, // Blue-green hue
          Math.random() * 0.4 + 0.4, // Saturation
          Math.random() * 0.4 + 0.4  // Lightness
        );
        
        const containerMaterial = new THREE.MeshStandardMaterial({ 
          color: color,
          roughness: 0.7,
          metalness: 0.2
        });
        
        const container = new THREE.Mesh(containerGeometry, containerMaterial);
        container.position.set(x, y * 1 + 0.5, z);
        container.castShadow = true;
        container.receiveShadow = true;
        scene.add(container);
        containers.push(container);
      }
    };
    
    // Create port grid with containers
   // --- COOL DESIGN: PYRAMID OF CONTAINERS ---
for (let x = -20; x <= 20; x += 5) {
  for (let z = -20; z <= 20; z += 3) {
    createContainer(x, z);
  }
}


// Build a pyramid 5 levels tall with base size 5


    
    // Add controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 10;
    controls.maxDistance = 50;
    controls.maxPolarAngle = Math.PI / 2;
    
    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      // Animate containers slightly
      containers.forEach((container, i) => {
        container.position.y += Math.sin(Date.now() * 0.001 + i) * 0.001;
      });
      
      controls.update();
      renderer.render(scene, camera);
    };
    
    animate();
    
    // Handle window resize
    const handleResize = () => {
      if (!mountRef.current) return;
      
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    
    window.addEventListener('resize', handleResize);
    
    // Store the current mount element for cleanup
    const currentMount = mountRef.current;
    
    // Cleanup on unmount
    return () => {
      window.removeEventListener('resize', handleResize);
      if (currentMount) {
        currentMount.removeChild(renderer.domElement);
      }
      
      containers.forEach(container => {
        container.geometry.dispose();
        if (Array.isArray(container.material)) {
          container.material.forEach(material => material.dispose());
        } else {
          container.material.dispose();
        }
        scene.remove(container);
      });
    };
  }, []);
  
  return <div ref={mountRef} className={`h-full w-full overflow-hidden rounded-lg ${className}`} />;
};

export default ThreeScene;
