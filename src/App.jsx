import React, { useState, useRef, useMemo, useEffect, Component } from 'react';
import * as THREE from 'three';
import {
  ShoppingBag,
  Search,
  X,
  Plus,
  Minus,
  Trash2,
  Flame,
  Leaf,
  Award,
  Clock,
  RotateCcw,
  ChefHat,
  CheckCircle2,
  Utensils,
  Sparkles as SparklesIcon,
  SlidersHorizontal,
  ArrowRight,
  Info,
  Bell,
  Sun,
  Moon
} from 'lucide-react';

// ============================================================================
// MENU DATA (Prices in Indian Rupees - ₹)
// ============================================================================
const CATEGORIES = ['All', 'Mains', 'Desserts', 'Drinks'];

const MENU_ITEMS = [
  {
    id: 'burger',
    name: 'Ember Wagyu Burger',
    category: 'Mains',
    price: 890,
    description:
      'Char-grilled A5 wagyu patty, aged cheddar, heirloom tomato, crisp butter lettuce on a toasted brioche bun with golden truffle fries.',
    prepTime: '14 min',
    calories: '840 kcal',
    tags: ["Chef's Pick"],
    sizes: [
      { label: 'Single Patty', priceDelta: 0 },
      { label: 'Double Wagyu', priceDelta: 350 },
    ],
    spiceLevels: ['Mild', 'Classic', 'Spicy Aioli'],
    addOns: [
      { name: 'Extra Truffle Fries', price: 180 },
      { name: 'Smoked Bacon', price: 160 },
      { name: 'Caramelized Onions', price: 90 },
    ],
  },
  {
    id: 'pizza',
    name: 'Artisan Pepperoni Pizza',
    category: 'Mains',
    price: 750,
    description:
      'Wood-fired sourdough crust topped with San Marzano tomato sauce, fresh mozzarella, crispy cup-and-char pepperoni, and basil.',
    prepTime: '16 min',
    calories: '920 kcal',
    tags: ['Spicy'],
    sizes: [
      { label: '10" Personal', priceDelta: 0 },
      { label: '14" Sharing', priceDelta: 380 },
    ],
    spiceLevels: ['Classic', 'Hot Honey Drizzle', 'Extra Chili'],
    addOns: [
      { name: 'Extra Mozzarella', price: 140 },
      { name: 'Roasted Garlic', price: 80 },
      { name: 'Fresh Burrata', price: 240 },
    ],
  },
  {
    id: 'ramen',
    name: 'Tonkotsu Ramen Bowl',
    category: 'Mains',
    price: 680,
    description:
      '18-hour simmered pork bone broth, springy wavy noodles, braised chashu, marinated soft-boiled egg, scallions, and roasted nori.',
    prepTime: '12 min',
    calories: '680 kcal',
    tags: ["Chef's Pick", 'Spicy'],
    sizes: [
      { label: 'Regular Bowl', priceDelta: 0 },
      { label: 'Large Bowl', priceDelta: 190 },
    ],
    spiceLevels: ['Original', 'Medium Heat', 'Fiery Chili Oil'],
    addOns: [
      { name: 'Extra Chashu Pork', price: 190 },
      { name: 'Ajitama Egg', price: 110 },
      { name: 'Extra Nori Sheets', price: 70 },
    ],
  },
  {
    id: 'cheesecake',
    name: 'Berry Glaze Cheesecake',
    category: 'Desserts',
    price: 420,
    description:
      'Velvety vanilla bean cheesecake on a buttery graham crust, crowned with glossy raspberry glaze, fresh strawberries, blueberries, and mint.',
    prepTime: '5 min',
    calories: '490 kcal',
    tags: ['Veg'],
    sizes: [
      { label: 'Single Slice', priceDelta: 0 },
      { label: 'Sharing Duo', priceDelta: 360 },
    ],
    spiceLevels: [],
    addOns: [
      { name: 'Extra Berry Compote', price: 90 },
      { name: 'Vanilla Gelato Scoop', price: 150 },
    ],
  },
  {
    id: 'matcha',
    name: 'Craft Iced Matcha',
    category: 'Drinks',
    price: 290,
    description:
      'Ceremonial-grade Uji matcha whisked to order and layered over chilled organic oat milk with crystal ice and a fresh lime twist.',
    prepTime: '3 min',
    calories: '140 kcal',
    tags: ['Veg'],
    sizes: [
      { label: 'Regular (12 oz)', priceDelta: 0 },
      { label: 'Large (16 oz)', priceDelta: 90 },
    ],
    spiceLevels: ['Unsweetened', 'Lightly Sweet', 'Classic Sweet'],
    addOns: [
      { name: 'Extra Matcha Shot', price: 110 },
      { name: 'Vanilla Bean Syrup', price: 60 },
    ],
  },
];

// Helper to format Indian Rupees
const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

// ============================================================================
// REALISTIC 3D DISH BUILDERS (No Steam)
// ============================================================================
function buildBurger3D() {
  const g = new THREE.Group();
  g.position.set(-0.2, 0.12, 0);

  const add = (geo, matProps, pos, rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = false) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(matProps));
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = cast;
    m.receiveShadow = receive;
    g.add(m);
    return m;
  };

  // Toasted Bottom Brioche Bun
  add(new THREE.CylinderGeometry(0.79, 0.72, 0.24, 48), { color: 0xc9823c, roughness: 0.72 }, [0, 0.16, 0], [0, 0, 0], [1, 1, 1], true, true);
  // Subtle toasted rim
  add(new THREE.TorusGeometry(0.74, 0.04, 12, 48), { color: 0x924d1e, roughness: 0.8 }, [0, 0.27, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);

  // Char-grilled Wagyu Patty
  add(new THREE.CylinderGeometry(0.81, 0.8, 0.22, 48), { color: 0x3b1f12, roughness: 0.9, metalness: 0.04 }, [0, 0.37, 0], [0, 0, 0], [1, 1, 1], true, true);
  // Seared edges / crust variation
  add(new THREE.TorusGeometry(0.79, 0.035, 10, 48), { color: 0x29140b, roughness: 0.95 }, [0, 0.44, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);

  // Glossy Melted Aged Cheddar
  add(new THREE.BoxGeometry(1.3, 0.055, 1.3), { color: 0xf59e0b, roughness: 0.24, metalness: 0.06 }, [0, 0.49, 0], [0, 0.4, 0]);

  // Crisp Butter Lettuce
  add(new THREE.TorusGeometry(0.67, 0.11, 12, 32), { color: 0x2f855a, roughness: 0.62 }, [0, 0.55, 0], [Math.PI / 2, 0, 0]);
  add(new THREE.TorusGeometry(0.62, 0.08, 10, 28), { color: 0x48bb78, roughness: 0.58 }, [0.04, 0.57, -0.02], [Math.PI / 2, 0.05, 0.2]);

  // Juicy Heirloom Tomato Slices
  add(new THREE.CylinderGeometry(0.39, 0.39, 0.07, 32), { color: 0xb91c1c, roughness: 0.18, metalness: 0.05 }, [-0.22, 0.61, 0.12]);
  add(new THREE.CylinderGeometry(0.37, 0.37, 0.07, 32), { color: 0xdc2626, roughness: 0.18, metalness: 0.05 }, [0.25, 0.62, -0.1]);

  // Glossy Brioche Top Bun
  add(new THREE.SphereGeometry(0.8, 48, 28, 0, Math.PI * 2, 0, Math.PI / 2), { color: 0xc2772e, roughness: 0.48, metalness: 0.04 }, [0, 0.64, 0], [0, 0, 0], [1, 0.64, 1], true, true);

  // Toasted Sesame Seeds
  const seedGeo = new THREE.SphereGeometry(0.024, 8, 8);
  const seedMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.42 });
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2 + Math.random() * 0.2;
    const r = 0.2 + (i % 3) * 0.22;
    const seed = new THREE.Mesh(seedGeo, seedMat);
    seed.position.set(Math.cos(angle) * r, 0.96 - r * r * 0.34, Math.sin(angle) * r);
    seed.rotation.set(0.3, angle, Math.random() * 0.5);
    seed.scale.set(0.75, 0.45, 1.35);
    seed.castShadow = true;
    g.add(seed);
  }

  // Golden Truffle Fries
  const fries = [
    { pos: [1.08, 0.25, 0.15], rot: [0.3, 0.2, -0.4], len: 0.72 },
    { pos: [1.18, 0.28, -0.05], rot: [-0.25, 0.4, -0.3], len: 0.78 },
    { pos: [1.02, 0.22, -0.18], rot: [-0.4, -0.1, -0.5], len: 0.68 },
    { pos: [1.24, 0.2, 0.18], rot: [0.4, 0.3, -0.6], len: 0.65 },
    { pos: [1.12, 0.32, 0.05], rot: [0.1, 0.5, -0.25], len: 0.8 },
    { pos: [0.98, 0.18, 0.28], rot: [0.5, -0.3, -0.55], len: 0.64 },
  ];
  fries.forEach((f) => {
    add(new THREE.BoxGeometry(0.08, f.len, 0.08), { color: 0xeab308, roughness: 0.52 }, f.pos, f.rot);
  });

  return { group: g, update: null };
}

function buildPizza3D() {
  const g = new THREE.Group();
  g.position.set(0, 0.14, 0);

  const add = (geo, matProps, pos, rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = false) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(matProps));
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = cast;
    m.receiveShadow = receive;
    g.add(m);
    return m;
  };

  // Wood-fired sourdough base
  add(new THREE.CylinderGeometry(1.38, 1.35, 0.1, 56), { color: 0xc98a4b, roughness: 0.86 }, [0, 0.05, 0], [0, 0, 0], [1, 1, 1], true, true);
  // Blistered crust rim
  add(new THREE.TorusGeometry(1.32, 0.125, 20, 56), { color: 0xb87333, roughness: 0.8 }, [0, 0.11, 0], [Math.PI / 2, 0, 0]);
  // San Marzano tomato sauce (glossy)
  add(new THREE.CylinderGeometry(1.22, 1.22, 0.03, 48), { color: 0x991b1b, roughness: 0.22, metalness: 0.05 }, [0, 0.11, 0], [0, 0, 0], [1, 1, 1], false, true);
  // Melted fresh mozzarella
  add(new THREE.CylinderGeometry(1.18, 1.18, 0.03, 48), { color: 0xfef3c7, roughness: 0.28, metalness: 0.04 }, [0, 0.135, 0], [0, 0, 0], [1, 1, 1], false, true);

  // Cup-and-char pepperoni slices
  const pepperonis = [
    [0, 0.16, 0], [0.48, 0.16, 0.12], [-0.45, 0.16, 0.18], [0.12, 0.16, 0.52],
    [-0.15, 0.16, -0.52], [0.5, 0.16, -0.35], [-0.52, 0.16, -0.3], [0.2, 0.16, 0.92],
    [-0.25, 0.16, 0.88], [0.85, 0.16, 0.35], [-0.86, 0.16, 0.32], [0.78, 0.16, -0.45],
    [-0.82, 0.16, -0.4],
  ];
  pepperonis.forEach((pos) => {
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 24), { color: 0x7f1d1d, roughness: 0.28, metalness: 0.06 }, pos);
    add(new THREE.TorusGeometry(0.148, 0.014, 8, 24), { color: 0x450a0a, roughness: 0.65 }, [pos[0], pos[1] + 0.012, pos[2]], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  });

  // Fresh basil leaves
  const basilLeaves = [
    { pos: [0.22, 0.18, 0.25], rot: [0.1, 0.4, 0.15] },
    { pos: [-0.3, 0.18, -0.15], rot: [-0.1, 1.2, 0.1] },
    { pos: [0.05, 0.18, -0.7], rot: [0.15, 2.2, -0.1] },
    { pos: [-0.62, 0.18, 0.55], rot: [0.08, 0.9, 0.1] },
    { pos: [0.65, 0.18, 0.05], rot: [-0.08, -0.6, 0.1] },
  ];
  basilLeaves.forEach((leaf) => {
    add(new THREE.SphereGeometry(0.1, 12, 12), { color: 0x15803d, roughness: 0.42 }, leaf.pos, leaf.rot, [1.45, 0.22, 0.85]);
  });

  return { group: g, update: null };
}

function buildRamen3D() {
  const g = new THREE.Group();
  g.position.set(0, 0.1, 0);

  const add = (geo, matProps, pos, rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = false) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(matProps));
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = cast;
    m.receiveShadow = receive;
    g.add(m);
    return m;
  };

  // Matte ceramic ramen bowl
  add(new THREE.CylinderGeometry(1.18, 0.65, 0.82, 48), { color: 0x181512, roughness: 0.24, metalness: 0.18 }, [0, 0.42, 0], [0, 0, 0], [1, 1, 1], true, true);
  add(new THREE.TorusGeometry(1.16, 0.032, 14, 48), { color: 0xc2a278, roughness: 0.32, metalness: 0.55 }, [0, 0.82, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  // Glossy rich Tonkotsu broth (raised to sit visibly near the rim)
  add(new THREE.CylinderGeometry(1.12, 1.12, 0.06, 44), { color: 0xc26d18, roughness: 0.12, metalness: 0.12 }, [0, 0.8, 0], [0, 0, 0], [1, 1, 1], false, true);
  // Springy wavy noodles (constrained within circular broth radius to prevent clipping & z-fighting)
  const noodleMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.36 });
  const maxBrothRadius = 0.88;
  for (let i = 0; i < 14; i++) {
    const zOffset = -0.58 + (i / 13) * 1.16;
    const halfSpan = Math.sqrt(Math.max(0.08, maxBrothRadius * maxBrothRadius - zOffset * zOffset)) * 0.88;
    const pts = [];
    for (let j = 0; j <= 12; j++) {
      const t = j / 12;
      const x = -halfSpan + t * halfSpan * 2;
      const wave = Math.sin(t * Math.PI * 3 + i * 0.7) * 0.022;
      const dome = Math.sin(t * Math.PI) * 0.055;
      const y = 0.845 + wave + dome + (1 - Math.abs(zOffset) / 0.7) * 0.025;
      const z = zOffset + Math.cos(t * Math.PI * 2 + i * 0.5) * 0.04;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const strand = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.024, 10, false), noodleMat);
    strand.castShadow = true;
    strand.receiveShadow = true;
    g.add(strand);
  }
  // Braised chashu slices
  add(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 28), { color: 0x6b2f10, roughness: 0.42 }, [-0.45, 0.88, -0.25], [0.15, 0.3, -0.2]);
  add(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 28), { color: 0x7c3712, roughness: 0.42 }, [-0.22, 0.9, -0.45], [0.2, 0.1, -0.1]);

  // Ajitama Soft-Boiled Egg Half
  const egg = new THREE.Group();
  egg.position.set(0.42, 0.89, -0.22);
  egg.rotation.set(0.1, -0.4, 0.15);
  const white = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 20), new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.22 }));
  white.scale.set(1, 0.55, 1.25);
  white.castShadow = true;
  egg.add(white);
  const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 20), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.12, metalness: 0.08 }));
  yolk.position.set(0, 0.07, 0);
  yolk.scale.set(1, 0.5, 1.1);
  egg.add(yolk);
  g.add(egg);

  const scallions = [
    [0.12, 0.86, 0.1], [0.24, 0.86, -0.05], [0.02, 0.86, -0.18],
    [-0.18, 0.86, 0.06], [0.32, 0.86, 0.15], [-0.08, 0.86, 0.24],
  ];
  scallions.forEach((pos) => {
    add(new THREE.TorusGeometry(0.055, 0.018, 8, 16), { color: 0x4ade80, roughness: 0.48 }, pos, [Math.PI / 2, 0, 0], [1, 1, 1], false);
  });

  // Nori & Chopsticks
  add(new THREE.BoxGeometry(0.62, 0.58, 0.02), { color: 0x103b20, roughness: 0.88 }, [0.52, 1.04, 0.45], [-0.35, -0.8, 0.1]);
  add(new THREE.CylinderGeometry(0.025, 0.04, 2.3, 14), { color: 0x5c2d16, roughness: 0.35 }, [0.2, 0.94, 0.2], [0, 0.4, Math.PI / 2 - 0.08]);
  add(new THREE.CylinderGeometry(0.025, 0.04, 2.3, 14), { color: 0x5c2d16, roughness: 0.35 }, [0.25, 0.95, 0.06], [0, 0.48, Math.PI / 2 - 0.08]);

  return { group: g, update: null };
}

function buildCheesecake3D() {
  const g = new THREE.Group();
  g.position.set(0, 0.12, 0);

  const add = (geo, matProps, pos, rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = false) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(matProps));
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = cast;
    m.receiveShadow = receive;
    g.add(m);
    return m;
  };

  // Helper to create a solid, closed pie-slice wedge geometry
  const createWedge = (radius, height, angle = Math.PI * 0.42) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.absarc(0, 0, radius, 0, angle, false);
    shape.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 36,
    });
    // Rotate so the flat wedge lies horizontally on the plate
    geo.rotateX(-Math.PI / 2);
    return geo;
  };

  // Buttery Graham Cracker Crust (solid wedge)
  add(createWedge(1.18, 0.16), { color: 0xb45309, roughness: 0.88 }, [-0.28, 0.0, 0.35], [0, -0.35, 0], [1, 1, 1], true, true);
  // Velvety Vanilla Bean Cheesecake Body (solid wedge)
  add(createWedge(1.16, 0.72), { color: 0xfef3c7, roughness: 0.38 }, [-0.28, 0.16, 0.35], [0, -0.35, 0], [1, 1, 1], true, true);
  // Glossy Raspberry Glaze Top (solid wedge)
  add(createWedge(1.18, 0.09), { color: 0xbe123c, roughness: 0.12, metalness: 0.1 }, [-0.28, 0.88, 0.35], [0, -0.35, 0], [1, 1, 1], true, true);

  // Fresh Strawberries
  add(new THREE.ConeGeometry(0.14, 0.28, 16), { color: 0xe11d48, roughness: 0.22 }, [0.22, 1.08, -0.18], [0.2, 0, -0.25]);
  add(new THREE.ConeGeometry(0.12, 0.24, 16), { color: 0xbe123c, roughness: 0.22 }, [0.46, 1.06, -0.02], [-0.15, 0.4, 0.2]);

  // Blueberries
  add(new THREE.SphereGeometry(0.065, 14, 14), { color: 0x312e81, roughness: 0.3 }, [0.12, 1.02, 0.04]);
  add(new THREE.SphereGeometry(0.06, 14, 14), { color: 0x1e1b4b, roughness: 0.3 }, [0.35, 1.02, -0.32]);
  add(new THREE.SphereGeometry(0.055, 14, 14), { color: 0x3730a3, roughness: 0.3 }, [0.58, 1.02, -0.18]);

  // Fresh Mint Leaf
  add(new THREE.SphereGeometry(0.11, 12, 12), { color: 0x15803d, roughness: 0.45 }, [0.32, 1.15, -0.1], [0.3, 0.6, 0.2], [1.4, 0.2, 0.7]);

  return { group: g, update: null };
}

function buildIcedMatcha3D() {
  const g = new THREE.Group();
  g.position.set(0, 0.12, 0);

  const add = (geo, matProps, pos, rot = [0, 0, 0], scale = [1, 1, 1], cast = true) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(matProps));
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = cast;
    g.add(m);
    return m;
  };

  add(new THREE.CylinderGeometry(0.52, 0.44, 0.9, 32), { color: 0xf5f5f4, roughness: 0.2 }, [0, 0.55, 0]);
  add(new THREE.CylinderGeometry(0.58, 0.52, 0.68, 32), { color: 0x16a34a, roughness: 0.25 }, [0, 1.32, 0]);
  add(
    new THREE.CylinderGeometry(0.64, 0.5, 1.95, 36, 1, true),
    { color: 0xe2e8f0, transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.15, side: THREE.DoubleSide },
    [0, 1.0, 0],
    [0, 0, 0],
    [1, 1, 1],
    false
  );
  add(new THREE.CylinderGeometry(0.51, 0.49, 0.12, 32), { color: 0xcbd5e1, transparent: true, opacity: 0.55, roughness: 0.1 }, [0, 0.06, 0], [0, 0, 0], [1, 1, 1], false);

  [
    { pos: [-0.16, 1.62, 0.1], rot: [0.3, 0.5, 0.2] },
    { pos: [0.18, 1.65, -0.08], rot: [-0.2, 0.9, 0.4] },
    { pos: [0.02, 1.55, 0.2], rot: [0.5, 0.2, -0.3] },
  ].forEach((ice) => {
    add(new THREE.BoxGeometry(0.24, 0.24, 0.24), { color: 0xecfeff, transparent: true, opacity: 0.62, roughness: 0.1 }, ice.pos, ice.rot, [1, 1, 1], false);
  });

  add(new THREE.CylinderGeometry(0.045, 0.045, 2.4, 16), { color: 0xfef3c7, roughness: 0.3 }, [0.15, 1.4, 0.05], [0.08, 0, -0.18]);
  add(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 20, 1, false, 0, Math.PI), { color: 0x65a30d, roughness: 0.4 }, [-0.6, 1.92, 0], [0, 0, Math.PI / 4]);

  return { group: g, update: null };
}

function buildDishById(id) {
  switch (id) {
    case 'burger':
      return buildBurger3D();
    case 'pizza':
      return buildPizza3D();
    case 'ramen':
      return buildRamen3D();
    case 'cheesecake':
      return buildCheesecake3D();
    case 'matcha':
      return buildIcedMatcha3D();
    default:
      return buildBurger3D();
  }
}

// ============================================================================
// PURE THREE.JS INTERACTIVE CANVAS COMPONENT
// ============================================================================
function RestaurantSceneCanvas({ activeDishId, resetTrigger, isLightMode }) {
  const containerRef = useRef(null);
  const dishRootRef = useRef(null);
  const dishUpdaterRef = useRef(null);
  const activeDishIdRef = useRef(activeDishId);
  const sceneThemeRefs = useRef({
    scene: null,
    table: null,
    motes: null,
    ambient: null,
    spot: null,
    warmBack: null,
  });

  // Compute responsive camera distance so the dish fits fully on mobile screens
  const getResponsiveRadius = () => {
    const w = containerRef.current?.clientWidth || window.innerWidth;
    const h = containerRef.current?.clientHeight || window.innerHeight;
    const aspect = w / Math.max(h, 1);
    if (aspect < 0.7) return 8.2;
    if (aspect < 1.0) return 6.9;
    return 5.4;
  };

  const cameraStateRef = useRef({
    theta: 0,
    phi: 1.05,
    radius: 5.4,
    targetTheta: 0,
    targetPhi: 1.05,
    targetRadius: 5.4,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  // Reset camera on trigger
  useEffect(() => {
    const r = getResponsiveRadius();
    cameraStateRef.current.targetTheta = 0;
    cameraStateRef.current.targetPhi = 1.05;
    cameraStateRef.current.targetRadius = r;
  }, [resetTrigger]);

  // Swap 3D dish model when activeDishId changes
  useEffect(() => {
    activeDishIdRef.current = activeDishId;
    const dishRoot = dishRootRef.current;
    if (!dishRoot) return;
    while (dishRoot.children.length > 0) {
      dishRoot.remove(dishRoot.children[0]);
    }
    const { group, update } = buildDishById(activeDishId);
    dishRoot.add(group);
    dishRoot.scale.set(0.65, 0.65, 0.65);
    dishUpdaterRef.current = update;
  }, [activeDishId]);

  // Update 3D scene lighting, background, fog, and table for Light/Dark mode
  useEffect(() => {
    const refs = sceneThemeRefs.current;
    if (!refs.scene) return;
    const bgHex = isLightMode ? '#f5f2ed' : '#0a0908';
    refs.scene.background.set(bgHex);
    refs.scene.fog.color.set(bgHex);
    if (refs.table) {
      refs.table.material.color.set(isLightMode ? 0xe6e0d6 : 0x171412);
      refs.table.material.roughness = isLightMode ? 0.72 : 0.65;
    }
    if (refs.motes) {
      refs.motes.material.color.set(isLightMode ? 0xb89b6a : 0xe7d3b0);
      refs.motes.material.opacity = isLightMode ? 0.18 : 0.25;
    }
    if (refs.ambient) refs.ambient.intensity = isLightMode ? 0.75 : 0.5;
    if (refs.spot) refs.spot.intensity = isLightMode ? 2.1 : 2.4;
    if (refs.warmBack) refs.warmBack.intensity = isLightMode ? 0.65 : 0.9;
  }, [isLightMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const initialBg = isLightMode ? '#f5f2ed' : '#0a0908';
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.Fog(initialBg, 6.8, 16.5);

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );

    // Apply responsive starting zoom immediately on mount
    const initialRadius = getResponsiveRadius();
    cameraStateRef.current.radius = initialRadius;
    cameraStateRef.current.targetRadius = initialRadius;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Warm Bistro Lighting
    const ambientLight = new THREE.AmbientLight(0xfff8f0, isLightMode ? 0.75 : 0.5);
    scene.add(ambientLight);
    const spotLight = new THREE.SpotLight(0xfff3d6, isLightMode ? 2.1 : 2.4, 20, 0.45, 0.9, 1.25);
    spotLight.position.set(3.2, 6.8, 4.2);
    spotLight.castShadow = true;
    spotLight.shadow.mapSize.set(1024, 1024);
    scene.add(spotLight);

    const warmBack = new THREE.PointLight(0xd9b382, isLightMode ? 0.65 : 0.9, 14);
    warmBack.position.set(-4, 3, -3);
    scene.add(warmBack);

    const fillFront = new THREE.PointLight(0xfef9f0, 0.45, 12);
    fillFront.position.set(0, 1.5, 4);
    scene.add(fillFront);

    // Floating Ambient Dust Motes
    const moteCount = 36;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 6;
      motePositions[i * 3 + 1] = Math.random() * 3.5 + 0.3;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: isLightMode ? 0xb89b6a : 0xe7d3b0,
        size: 0.032,
        transparent: true,
        opacity: isLightMode ? 0.18 : 0.25,
      })
    );
    scene.add(motes);

    // Minimalist Matte Obsidian / Alabaster Table
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.5, 0.1, 64),
      new THREE.MeshStandardMaterial({
        color: isLightMode ? 0xe6e0d6 : 0x171412,
        roughness: isLightMode ? 0.72 : 0.65,
        metalness: 0.12,
      })
    );
    table.position.set(0, -0.04, 0);
    table.receiveShadow = true;
    scene.add(table);

    sceneThemeRefs.current = {
      scene,
      table,
      motes,
      ambient: ambientLight,
      spot: spotLight,
      warmBack,
    };

    // Centerpiece Showcase Group (Plate + Dish)
    const showcaseGroup = new THREE.Group();
    scene.add(showcaseGroup);

    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.68, 1.48, 0.12, 56),
      new THREE.MeshStandardMaterial({ color: 0xedeae6, roughness: 0.28, metalness: 0.04 })
    );
    plate.position.set(0, 0.04, 0);
    plate.castShadow = true;
    plate.receiveShadow = true;
    showcaseGroup.add(plate);

    const plateRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.022, 12, 56),
      new THREE.MeshStandardMaterial({ color: 0xc2a278, roughness: 0.35, metalness: 0.5 })
    );
    plateRim.position.set(0, 0.11, 0);
    plateRim.rotation.x = Math.PI / 2;
    showcaseGroup.add(plateRim);

    const dishRoot = new THREE.Group();
    showcaseGroup.add(dishRoot);
    dishRootRef.current = dishRoot;

    // Initial Dish
    const initial = buildDishById(activeDishId);
    dishRoot.add(initial.group);
    dishUpdaterRef.current = initial.update;

    // Pointer / Touch Orbit Controls
    const dom = renderer.domElement;
    const onPointerDown = (e) => {
      cameraStateRef.current.isDragging = true;
      cameraStateRef.current.lastX = e.clientX;
      cameraStateRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!cameraStateRef.current.isDragging) return;
      const dx = e.clientX - cameraStateRef.current.lastX;
      const dy = e.clientY - cameraStateRef.current.lastY;
      cameraStateRef.current.lastX = e.clientX;
      cameraStateRef.current.lastY = e.clientY;
      cameraStateRef.current.targetTheta -= dx * 0.007;
      cameraStateRef.current.targetPhi = Math.max(
        Math.PI / 6,
        Math.min(Math.PI / 2.25, cameraStateRef.current.targetPhi - dy * 0.006)
      );
    };
    const onPointerUp = () => {
      cameraStateRef.current.isDragging = false;
    };
    const onWheel = (e) => {
      e.preventDefault();
      cameraStateRef.current.targetRadius = Math.max(
        3.0,
        Math.min(10.0, cameraStateRef.current.targetRadius + e.deltaY * 0.003)
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    // Resize Handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      cameraStateRef.current.targetRadius = getResponsiveRadius();
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    const clock = new THREE.Clock();
    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Keep the ramen noodles static; gently float & rotate other dishes
      if (activeDishIdRef.current === 'ramen') {
        showcaseGroup.rotation.y = 0;
        showcaseGroup.position.y = 0;
      } else {
        showcaseGroup.rotation.y += 0.0045;
        showcaseGroup.position.y = Math.sin(t * 1.2) * 0.05;
      }
      dishRoot.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);

      if (dishUpdaterRef.current) {
        dishUpdaterRef.current(t);
      }

      // Gentle dust drift
      motes.rotation.y = t * 0.04;

      // Smooth damped camera orbit
      const cs = cameraStateRef.current;
      cs.theta += (cs.targetTheta - cs.theta) * 0.08;
      cs.phi += (cs.targetPhi - cs.phi) * 0.08;
      cs.radius += (cs.targetRadius - cs.radius) * 0.08;

      camera.position.set(
        cs.radius * Math.sin(cs.phi) * Math.sin(cs.theta),
        cs.radius * Math.cos(cs.phi),
        cs.radius * Math.sin(cs.phi) * Math.cos(cs.theta)
      );
      camera.lookAt(0, 0.5, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-[#0a0908] text-stone-400 text-xs tracking-widest uppercase">
          3D preview unavailable in this browser.
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDish, setActiveDish] = useState(MENU_ITEMS[0]);
  const [resetTrigger, setResetTrigger] = useState(0);

  // Customization modal state
  const [customizingDish, setCustomizingDish] = useState(null);
  const [selectedSize, setSelectedSize] = useState(0);
  const [selectedSpice, setSelectedSpice] = useState('');
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [instructions, setInstructions] = useState('');
  const [modalQty, setModalQty] = useState(1);

  // Cart & order state
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [tipPercent, setTipPercent] = useState(10);
  const [orderStatusStep, setOrderStatusStep] = useState(null);
  const [toast, setToast] = useState(null);
  const [waiterCalled, setWaiterCalled] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleCallWaiter = () => {
    setWaiterCalled((prev) => {
      const next = !prev;
      showToast(
        next
          ? 'Waiter notified · On the way to Table 07'
          : 'Waiter request cancelled'
      );
      return next;
    });
  };

  const filteredMenu = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const openCustomize = (dish) => {
    setCustomizingDish(dish);
    setSelectedSize(0);
    setSelectedSpice(dish.spiceLevels[0] || '');
    setSelectedAddOns([]);
    setInstructions('');
    setModalQty(1);
  };

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.name === addOn.name)
        ? prev.filter((a) => a.name !== addOn.name)
        : [...prev, addOn]
    );
  };

  const modalUnitPrice = useMemo(() => {
    if (!customizingDish) return 0;
    const sizeDelta = customizingDish.sizes[selectedSize]?.priceDelta || 0;
    const addOnSum = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
    return customizingDish.price + sizeDelta + addOnSum;
  }, [customizingDish, selectedSize, selectedAddOns]);

  const handleAddToCart = () => {
    if (!customizingDish) return;
    const newItem = {
      cartId: `${customizingDish.id}-${Date.now()}`,
      dish: customizingDish,
      size: customizingDish.sizes[selectedSize]?.label || '',
      spice: selectedSpice,
      addOns: selectedAddOns,
      instructions: instructions.trim(),
      unitPrice: modalUnitPrice,
      qty: modalQty,
    };
    setCart((prev) => [...prev, newItem]);
    setCustomizingDish(null);
    showToast(`Added ${customizingDish.name}`);
  };

  const updateCartQty = (cartId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === cartId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeCartItem = (cartId) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((s, i) => s + i.unitPrice * i.qty, 0), [cart]);
  const tax = subtotal * 0.08;
  const serviceCharge = subtotal * 0.05;
  const tipAmount = subtotal * (tipPercent / 100);
  const grandTotal = subtotal + tax + serviceCharge + tipAmount;

  const orderSteps = [
    { label: 'Order Received', desc: 'Sent to Ember & Oak kitchen', icon: CheckCircle2 },
    { label: 'Preparing', desc: 'Chefs are crafting your dishes', icon: ChefHat },
    { label: 'Plating', desc: 'Final garnish & quality check', icon: Utensils },
    { label: 'On the Way', desc: 'Bringing your order to Table 07', icon: SparklesIcon },
  ];

  const handleSendOrder = () => {
    setIsCartOpen(false);
    setCart([]);
    setOrderStatusStep(0);
    setTimeout(() => setOrderStatusStep((s) => (s !== null ? 1 : null)), 3000);
    setTimeout(() => setOrderStatusStep((s) => (s !== null ? 2 : null)), 6500);
    setTimeout(() => setOrderStatusStep((s) => (s !== null ? 3 : null)), 10000);
  };

  return (
    <div
      className={`relative w-screen h-screen overflow-hidden font-sans select-none antialiased transition-colors duration-300 ${
        isLightMode ? 'bg-[#f5f2ed] text-stone-900' : 'bg-[#0a0908] text-stone-100'
      }`}
    >
      {/* ================================================================ */}
      {/* 3D INTERACTIVE CANVAS                                            */}
      {/* ================================================================ */}
      <div className="absolute inset-0 z-0">
        <WebGLErrorBoundary>
          <RestaurantSceneCanvas
            activeDishId={activeDish.id}
            resetTrigger={resetTrigger}
            isLightMode={isLightMode}
          />
        </WebGLErrorBoundary>
      </div>

      {/* Subtle Vignette */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 bg-gradient-to-b ${
          isLightMode
            ? 'from-[#f5f2ed]/75 via-transparent to-[#f5f2ed]/85'
            : 'from-black/60 via-transparent to-black/80'
        }`}
      />

      {/* ================================================================ */}
      {/* TOP BAR HUD                                                      */}
      {/* ================================================================ */}
      <header className="absolute top-0 left-0 right-0 z-20 px-4 sm:px-8 pt-4 sm:pt-6 pb-2 sm:pb-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Branding & Table Indicator */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-2 h-2 rounded-full bg-[#c8a97e]" />
            <div>
              <h1
                className={`text-xs sm:text-base font-light tracking-[0.26em] sm:tracking-[0.32em] leading-none ${
                  isLightMode ? 'text-stone-900' : 'text-stone-50'
                }`}
              >
                EMBER & OAK
              </h1>
              <span
                className={`block text-[8px] sm:text-[9px] uppercase tracking-[0.2em] sm:tracking-[0.28em] mt-1 ${
                  isLightMode ? 'text-stone-600' : 'text-stone-400'
                }`}
              >
                Table 07
              </span>
            </div>
          </div>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <div className="relative hidden md:block">
            <Search
              className={`w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                isLightMode ? 'text-stone-500' : 'text-stone-400'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu"
              className={`w-40 lg:w-48 backdrop-blur-2xl border focus:border-[#c8a97e]/60 rounded-full pl-9 pr-4 py-2 text-[11px] tracking-wide outline-none transition ${
                isLightMode
                  ? 'bg-white/75 border-stone-300/80 text-stone-900 placeholder-stone-500'
                  : 'bg-black/35 border-white/10 text-stone-100 placeholder-stone-500'
              }`}
            />
          </div>

          <button
            onClick={handleCallWaiter}
            title={waiterCalled ? 'Click to cancel waiter request' : 'Call waiter to Table 07'}
            className={`flex items-center gap-1.5 backdrop-blur-2xl border rounded-full p-2 sm:px-3.5 sm:py-2 text-[11px] tracking-wider uppercase transition active:scale-95 ${
              waiterCalled
                ? 'bg-[#c8a97e]/20 border-[#c8a97e]/70 text-[#9c7a4c]'
                : isLightMode
                  ? 'bg-white/75 hover:bg-white border-stone-300/80 text-stone-800'
                  : 'bg-black/35 hover:bg-white/10 border-white/10 text-stone-200'
            }`}
          >
            <Bell className={`w-3.5 h-3.5 ${waiterCalled ? 'animate-pulse text-[#c8a97e]' : ''}`} />
            <span className="hidden sm:inline">{waiterCalled ? 'Cancel Waiter' : 'Call Waiter'}</span>
          </button>

          <button
            onClick={() => setIsLightMode((prev) => !prev)}
            title={isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className={`flex items-center justify-center backdrop-blur-2xl border rounded-full p-2 transition active:scale-95 ${
              isLightMode
                ? 'bg-white/75 hover:bg-white border-stone-300/80 text-stone-800'
                : 'bg-black/35 hover:bg-white/10 border-white/10 text-stone-200'
            }`}
          >
            {isLightMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setResetTrigger((n) => n + 1)}
            title="Reset 3D View"
            className={`flex items-center gap-1.5 backdrop-blur-2xl border rounded-full p-2 sm:px-3.5 sm:py-2 text-[11px] tracking-wider uppercase transition active:scale-95 ${
              isLightMode
                ? 'bg-white/75 hover:bg-white border-stone-300/80 text-stone-700'
                : 'bg-black/35 hover:bg-white/10 border-white/10 text-stone-300'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            onClick={() => setIsCartOpen(true)}
            className={`relative flex items-center gap-1.5 sm:gap-2 font-medium tracking-wider uppercase rounded-full px-3.5 sm:px-5 py-2 text-[10px] sm:text-[11px] shadow-lg transition active:scale-95 ${
              isLightMode
                ? 'bg-stone-900 hover:bg-stone-800 text-stone-50'
                : 'bg-stone-100 hover:bg-white text-stone-950'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Bag</span>
            {cartCount > 0 && (
              <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#c8a97e] text-stone-950 text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ================================================================ */}
      {/* EDITORIAL CENTER STAGE TITLE (Gallery Style)                     */}
      {/* ================================================================ */}
      <div className="pointer-events-none absolute top-16 sm:top-24 left-1/2 -translate-x-1/2 z-20 text-center w-full max-w-md px-4 sm:px-6">
        <span className="inline-block text-[9px] sm:text-[10px] uppercase tracking-[0.34em] text-[#c8a97e] mb-1 sm:mb-1.5">
          {activeDish.category}
        </span>
        <h2
          className={`text-xl sm:text-4xl font-light tracking-tight drop-shadow ${
            isLightMode ? 'text-stone-900' : 'text-stone-50'
          }`}
        >
          {activeDish.name}
        </h2>
        <div
          className={`mt-1.5 sm:mt-2 flex items-center justify-center gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] font-light tracking-wide ${
            isLightMode ? 'text-stone-600' : 'text-stone-400'
          }`}
        >
          <span>{formatINR(activeDish.price)}</span>
          <span className={`w-1 h-1 rounded-full ${isLightMode ? 'bg-stone-400' : 'bg-stone-600'}`} />
          <span>{activeDish.prepTime}</span>
          <span className={`w-1 h-1 rounded-full ${isLightMode ? 'bg-stone-400' : 'bg-stone-600'}`} />
          <span>{activeDish.calories}</span>
        </div>
      </div>

      {/* ================================================================ */}
      {/* RIGHT VERTICAL DISH GALLERY RAIL                                 */}
      {/* ================================================================ */}
      <aside className="hidden lg:flex flex-col gap-2 absolute top-1/2 -translate-y-1/2 right-8 z-20 w-60 bg-black/25 backdrop-blur-2xl border border-white/10 rounded-3xl p-3">
        <div className="px-3 pt-2 pb-1 flex items-center justify-between border-b border-white/10 mb-1">
          <span className="text-[9px] uppercase tracking-[0.26em] text-stone-400">
            Menu Selection
          </span>
          <span className="text-[9px] uppercase tracking-[0.2em] text-[#c8a97e]">
            {filteredMenu.length}
          </span>
        </div>
        {filteredMenu.map((dish, idx) => {
          const isActive = activeDish.id === dish.id;
          return (
            <button
              key={dish.id}
              onClick={() => setActiveDish(dish)}
              className={`w-full text-left px-3 py-2.5 rounded-2xl transition flex items-center justify-between gap-2 ${
                isActive
                  ? 'bg-white/10 text-stone-50 border border-[#c8a97e]/40'
                  : 'text-stone-400 border border-transparent hover:bg-white/5 hover:text-stone-200'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[11px] font-medium truncate">
                  {String(idx + 1).padStart(2, '0')} · {dish.name}
                </div>
                <div className="text-[10px] font-light text-stone-500">
                  {dish.category}
                </div>
              </div>
              <span className={`text-[11px] shrink-0 ${isActive ? 'text-[#c8a97e]' : 'text-stone-500'}`}>
                {formatINR(dish.price)}
              </span>
            </button>
          );
        })}
      </aside>

      {/* ================================================================ */}
      {/* COMPACT BOTTOM DOCK (Categories + Primary Action)                */}
      {/* ================================================================ */}
      <section className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2.5rem)] max-w-3xl flex flex-col items-center gap-2.5 sm:gap-3">
        {/* Mobile/Tablet Horizontal Dish Switcher */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto max-w-full pb-1 no-scrollbar px-1">
          {filteredMenu.map((dish) => {
            const isActive = activeDish.id === dish.id;
            return (
              <button
                key={dish.id}
                onClick={() => setActiveDish(dish)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-[11px] backdrop-blur-2xl border transition ${
                  isActive
                    ? isLightMode
                      ? 'bg-stone-900 text-stone-50 border-stone-900 font-medium'
                      : 'bg-[#c8a97e] text-stone-950 border-[#c8a97e] font-medium'
                    : isLightMode
                      ? 'bg-white/80 text-stone-700 border-stone-300/80'
                      : 'bg-black/40 text-stone-300 border-white/10'
                }`}
              >
                {dish.name} · {formatINR(dish.price)}
              </button>
            );
          })}
        </div>

        {/* Floating Dock Bar */}
        <div
          className={`w-full backdrop-blur-2xl border rounded-full px-2.5 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-4 shadow-2xl ${
            isLightMode
              ? 'bg-white/80 border-stone-300/80'
              : 'bg-black/40 border-white/10'
          }`}
        >
          {/* Categories */}
          <div className="flex items-center gap-0.5 sm:gap-2 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap px-2.5 sm:px-3 py-1.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.2em] transition ${
                    active
                      ? isLightMode
                        ? 'bg-stone-900/10 text-stone-900 font-medium'
                        : 'bg-white/15 text-stone-50 font-medium'
                      : isLightMode
                        ? 'text-stone-500 hover:text-stone-900'
                        : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Primary Action */}
          <button
            onClick={() => openCustomize(activeDish)}
            className={`shrink-0 py-2 px-4 sm:px-6 rounded-full font-medium tracking-[0.12em] sm:tracking-[0.14em] uppercase text-[10px] sm:text-[11px] flex items-center gap-1.5 sm:gap-2 transition active:scale-95 ${
              isLightMode
                ? 'bg-stone-900 hover:bg-stone-800 text-stone-50'
                : 'bg-stone-100 hover:bg-white text-stone-950'
            }`}
          >
            <span>Order · {formatINR(activeDish.price)}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* ================================================================ */}
      {/* DISH CUSTOMIZATION MODAL                                         */}
      {/* ================================================================ */}
      {customizingDish && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <div className="w-full max-w-lg bg-[#12100e] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase tracking-[0.26em] text-[#c8a97e]">
                  {customizingDish.category}
                </span>
                <h2 className="text-2xl font-light tracking-tight text-stone-50 mt-1">
                  {customizingDish.name}
                </h2>
              </div>
              <button
                onClick={() => setCustomizingDish(null)}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-stone-400 hover:text-stone-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5 text-sm">
              {/* Size Selector */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300/80 font-semibold mb-2">
                  Portion Size
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {customizingDish.sizes.map((s, idx) => (
                    <button
                      key={s.label}
                      onClick={() => setSelectedSize(idx)}
                      className={`p-3 rounded-xl border text-left transition ${
                        selectedSize === idx
                          ? 'bg-amber-500/20 border-amber-400 text-amber-50'
                          : 'bg-white/5 border-white/10 text-amber-100/75 hover:border-white/25'
                      }`}
                    >
                      <div className="font-semibold text-xs">{s.label}</div>
                      <div className="text-[11px] text-amber-300 mt-0.5">
                        {s.priceDelta > 0 ? `+${formatINR(s.priceDelta)}` : 'Included'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Spice / Sweetness Level */}
              {customizingDish.spiceLevels.length > 0 && (
                <div>
                  <label className="block text-xs uppercase tracking-wider text-amber-300/80 font-semibold mb-2">
                    Preference / Spice Level
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {customizingDish.spiceLevels.map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setSelectedSpice(lvl)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                          selectedSpice === lvl
                            ? 'bg-amber-500 text-stone-950 border-amber-400'
                            : 'bg-white/5 text-amber-100/75 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Add-ons */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300/80 font-semibold mb-2">
                  Add-ons & Extras
                </label>
                <div className="space-y-2">
                  {customizingDish.addOns.map((addOn) => {
                    const checked = selectedAddOns.some((a) => a.name === addOn.name);
                    return (
                      <label
                        key={addOn.name}
                        onClick={() => toggleAddOn(addOn)}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                          checked
                            ? 'bg-amber-500/15 border-amber-400/60'
                            : 'bg-white/5 border-white/10 hover:border-white/20'
                        }`}
                      >
                        <span className="text-xs font-medium text-amber-50">
                          {addOn.name}
                        </span>
                        <span className="text-xs font-semibold text-amber-300">
                          +{formatINR(addOn.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Special Kitchen Instructions */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-amber-300/80 font-semibold mb-2">
                  Special Kitchen Instructions
                </label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Allergies, no onions, sauce on the side..."
                  className="w-full bg-white/5 border border-white/10 focus:border-amber-400/60 rounded-xl p-3 text-xs text-amber-50 placeholder-amber-200/35 outline-none resize-none"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-white/10 bg-black/40 flex items-center gap-4">
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full p-1">
                <button
                  onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-stone-300"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center text-sm font-light">{modalQty}</span>
                <button
                  onClick={() => setModalQty((q) => q + 1)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-stone-300"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                className="flex-1 py-3.5 rounded-full bg-stone-100 hover:bg-white text-stone-950 font-medium tracking-[0.12em] uppercase text-[11px] shadow-lg transition active:scale-[0.98]"
              >
                Add to Bag · {formatINR(modalUnitPrice * modalQty)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SLIDE-OUT CART & CHECKOUT DRAWER                                 */}
      {/* ================================================================ */}
      {isCartOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md h-full bg-[#12100e] border-l border-white/10 shadow-2xl flex flex-col">
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-light tracking-wide text-stone-50">Table 07</h2>
                <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500 mt-1">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'}
                </p>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-stone-400 hover:text-stone-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-amber-200/50 py-12">
                  <ShoppingBag className="w-12 h-12 mb-3 opacity-40" />
                  <p className="text-sm font-medium">Your table order is empty</p>
                  <p className="text-xs mt-1">
                    Explore dishes in 3D and tap + to add them.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-amber-50">
                          {item.dish.name}
                        </h4>
                        <p className="text-[11px] text-amber-300/80">
                          {item.size}
                          {item.spice ? ` · ${item.spice}` : ''}
                        </p>
                        {item.addOns.length > 0 && (
                          <p className="text-[11px] text-amber-100/60">
                            + {item.addOns.map((a) => a.name).join(', ')}
                          </p>
                        )}
                        {item.instructions && (
                          <p className="text-[11px] italic text-amber-200/50 mt-0.5">
                            “{item.instructions}”
                          </p>
                        )}
                      </div>
                      <span className="text-sm font-bold text-amber-400">
                        {formatINR(item.unitPrice * item.qty)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5 bg-stone-950/60 rounded-full p-0.5 border border-white/10">
                        <button
                          onClick={() => updateCartQty(item.cartId, -1)}
                          className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateCartQty(item.cartId, 1)}
                          className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeCartItem(item.cartId)}
                        className="text-xs text-red-400/80 hover:text-red-300 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-black/40 space-y-5">
                {/* Tip Selector */}
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.22em] text-stone-400 mb-2.5">
                    Gratuity
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {[10, 15, 18, 0].map((pct) => (
                      <button
                        key={pct}
                        onClick={() => setTipPercent(pct)}
                        className={`py-2 rounded-full text-[11px] tracking-wider border transition ${
                          tipPercent === pct
                            ? 'bg-stone-100 text-stone-950 border-stone-100 font-medium'
                            : 'bg-transparent text-stone-400 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {pct === 0 ? 'None' : `${pct}%`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Totals */}
                <div className="space-y-2 text-xs font-light text-stone-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-stone-200">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (8%)</span>
                    <span className="text-stone-200">{formatINR(tax)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service (5%)</span>
                    <span className="text-stone-200">{formatINR(serviceCharge)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tip ({tipPercent}%)</span>
                    <span className="text-stone-200">{formatINR(tipAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-white/10 text-base font-light text-stone-50">
                    <span>Total</span>
                    <span className="text-[#c8a97e]">{formatINR(grandTotal)}</span>
                  </div>
                </div>

                <button
                  onClick={handleSendOrder}
                  className="w-full py-3.5 rounded-full bg-stone-100 hover:bg-white text-stone-950 font-medium tracking-[0.16em] uppercase text-[11px] flex items-center justify-center gap-2 shadow-lg transition active:scale-[0.98]"
                >
                  Place Order
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* LIVE ORDER STATUS TRACKER MODAL                                  */}
      {/* ================================================================ */}
      {orderStatusStep !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#1a1410] border border-amber-500/30 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-emerald-400 font-semibold">
                  Live Kitchen Tracker
                </span>
                <h3 className="text-xl font-bold text-amber-50">Table 07 Order</h3>
              </div>
              <div className="text-right">
                <div className="text-xs text-amber-200/60">Est. Wait</div>
                <div className="text-sm font-bold text-amber-400">
                  {orderStatusStep === 3 ? 'Arriving Now' : `${12 - orderStatusStep * 4} min`}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mb-6">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-700"
                style={{ width: `${((orderStatusStep + 1) / orderSteps.length) * 100}%` }}
              />
            </div>

            <div className="space-y-4 mb-6">
              {orderSteps.map((step, i) => {
                const Icon = step.icon;
                const done = i <= orderStatusStep;
                const active = i === orderStatusStep;
                return (
                  <div key={step.label} className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                        done
                          ? 'bg-amber-500 text-stone-950'
                          : 'bg-white/5 text-amber-200/30'
                      } ${active ? 'ring-4 ring-amber-500/25' : ''}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div
                        className={`text-sm font-semibold ${
                          done ? 'text-amber-50' : 'text-amber-200/40'
                        }`}
                      >
                        {step.label}
                      </div>
                      <div className="text-xs text-amber-200/55">{step.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setOrderStatusStep(null)}
              className="w-full py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-amber-100 text-xs font-semibold transition"
            >
              Back to 3D Menu
            </button>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TOAST NOTIFICATION                                               */}
      {/* ================================================================ */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#141210]/95 border border-white/15 text-stone-100 px-5 py-2.5 rounded-full shadow-2xl text-[11px] tracking-wider uppercase flex items-center gap-2.5 backdrop-blur-2xl">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c8a97e]" />
          {toast}
        </div>
      )}
    </div>
  );
}