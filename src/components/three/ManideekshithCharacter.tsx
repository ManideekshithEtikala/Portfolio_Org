import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useFBX, useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

export default function ManideekshithCharacter() {
  const manideekshithAnimation = useStore((s) => s.manideekshithAnimation);
  const scrollProgress = useStore((s) => s.scrollProgress);

  const groupRef = useRef<THREE.Group>(null!);

  // 1. Load the Ready Player Me avatar
  const { scene } = useGLTF('/harry.glb');

  // 2. Load the FBX animations
  const waveFbx = useFBX('/Waving.fbx');
  const walkFbx = useFBX('/Walking.fbx');
  const sitFbx = useFBX('/Sitting Gun Motion.fbx');
  const phoneFbx = useFBX('/Talking Phone Pacing.fbx');

  // 3. Extract and rename the animation clips so they map to actions
  const clips = useMemo(() => {
    const boneMap = new Map<string, string>();
    scene.traverse((child) => {
      if (child instanceof THREE.Bone || (child as any).isBone) {
        const cleanName = child.name.replace(/^mixamorig:?/, '').toLowerCase();
        boneMap.set(cleanName, child.name);
      }
    });

    const processClip = (clip: THREE.AnimationClip, name: string) => {
      const cloned = clip.clone();
      cloned.name = name;
      
      // Filter out scale tracks to prevent bone scaling bugs (microscopic/giant models)
      cloned.tracks = cloned.tracks.filter((track) => {
        return !track.name.endsWith('.scale');
      });

      cloned.tracks.forEach((track) => {
        const parts = track.name.split('.');
        const trackBoneName = parts[0];
        const propertyName = parts.slice(1).join('.');

        // Clean track bone name to match suffix
        const cleanTrackBone = trackBoneName.replace(/^mixamorig:?/, '').toLowerCase();
        
        // Find corresponding bone name in GLB
        const glbBoneName = boneMap.get(cleanTrackBone);
        if (glbBoneName) {
          track.name = glbBoneName + '.' + propertyName;
        }

        // Auto-scale position track keyframes from centimeters to meters if values are large
        if (propertyName.includes('position') && track.values) {
          let needsScaling = false;
          for (let i = 0; i < track.values.length; i++) {
            if (Math.abs(track.values[i]) > 10) {
              needsScaling = true;
              break;
            }
          }
          if (needsScaling) {
            for (let i = 0; i < track.values.length; i++) {
              track.values[i] *= 0.01;
            }
          }
        }
      });

      return cloned;
    };

    const waveClip = processClip(waveFbx.animations[0], 'greeting');
    const walkClip = processClip(walkFbx.animations[0], 'walking');
    const sitClip = processClip(sitFbx.animations[0], 'sitting');
    const phoneClip = processClip(phoneFbx.animations[0], 'idle');

    return [waveClip, walkClip, sitClip, phoneClip];
  }, [scene, waveFbx, walkFbx, sitFbx, phoneFbx]);

  // 4. Hook up the animations to the loaded scene
  const { actions } = useAnimations(clips, scene);

  const activeActionRef = useRef<THREE.AnimationAction | null>(null);

  // References to arm and hand bones for manual keyboard alignment
  const bones = useRef<{
    leftArm?: THREE.Object3D;
    leftForeArm?: THREE.Object3D;
    leftHand?: THREE.Object3D;
    rightArm?: THREE.Object3D;
    rightForeArm?: THREE.Object3D;
    rightHand?: THREE.Object3D;
  }>({});

  // 5. Apply shadows and adjust materials for cyberpunk aesthetic & map bones
  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Bone || (child as any).isBone) {
        const cleanName = child.name.replace(/^mixamorig:?/, '').toLowerCase();
        if (cleanName === 'leftarm') bones.current.leftArm = child;
        if (cleanName === 'leftforearm') bones.current.leftForeArm = child;
        if (cleanName === 'lefthand') bones.current.leftHand = child;
        if (cleanName === 'rightarm') bones.current.rightArm = child;
        if (cleanName === 'rightforearm') bones.current.rightForeArm = child;
        if (cleanName === 'righthand') bones.current.rightHand = child;
      }

      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.name.includes('Head') || child.name.includes('Skin') || child.name.includes('Body')) {
          if (child.material && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.roughness = 0.52; // realistic skin sheen
            child.material.metalness = 0.0;
            // Subtle color calibration to warm up skin tone and remove gray tints
            if (child.material.color) {
              child.material.color.r = Math.min(child.material.color.r * 1.06, 1.0);
              child.material.color.g = Math.min(child.material.color.g * 1.02, 1.0);
            }
          }
        }

        if (child.name.includes('Glasses')) {
          if (child.material && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.color.set(new THREE.Color('#00f3ff'));
            child.material.emissive = new THREE.Color('#00f3ff');
            child.material.emissiveIntensity = 0.9;
          }
        }
      }
    });
  }, [scene]);

  // 6. Handle action transitions based on the active animation state
  useEffect(() => {
    let clipName = manideekshithAnimation;
    
    if (manideekshithAnimation === 'typing') {
      clipName = 'sitting';
    } else if (manideekshithAnimation === 'farewell') {
      clipName = 'greeting';
    }

    const nextAction = actions[clipName];
    if (nextAction) {
      const prevAction = activeActionRef.current;
      
      nextAction.reset();
      nextAction.setEffectiveTimeScale(1);
      nextAction.setEffectiveWeight(1);
      nextAction.play();

      if (prevAction && prevAction !== nextAction) {
        prevAction.crossFadeTo(nextAction, 0.45, true);
      }
      
      activeActionRef.current = nextAction;
    }
  }, [manideekshithAnimation, actions]);

  // Calculate Manideekshith's total height from feet to head at 1.08 scale
  const manideekshithScale = 1.08;
  const manideekshithTotalHeight = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    return size.y * manideekshithScale;
  }, [scene]);

  const heightY = manideekshithTotalHeight / 2;

  // 7. Smoothly lerp position and rotation of the character root
  const currentPos = useMemo(() => new THREE.Vector3(-2, heightY, 1), [heightY]);
  const targetPos = useMemo(() => new THREE.Vector3(-2, heightY, 1), [heightY]);
  
  const currentRotY = useRef(0.0);
  const targetRotY = useRef(0.0);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (manideekshithAnimation === 'greeting') {
      // Hero state (scroll 0%): feet at 0, centered close to camera, waving
      targetPos.set(-1.0, heightY, 3.2);
      targetRotY.current = 0.0;
    } else if (manideekshithAnimation === 'walking') {
      const walkProgress = THREE.MathUtils.clamp((scrollProgress - 0.1) / 0.2, 0, 1);
      // Walks from x = -1.0, z = 3.2 -> x = 1.8, z = -0.3
      const posX = THREE.MathUtils.lerp(-1.0, 1.8, walkProgress);
      const posZ = THREE.MathUtils.lerp(3.2, -0.3, walkProgress);
      targetPos.set(posX, heightY, posZ);
      
      // Rotate to face walking direction, then face monitors near desk
      const walkAngle = Math.atan2(2.8, -3.5);
      targetRotY.current = THREE.MathUtils.lerp(0.0, walkAngle, Math.min(walkProgress * 1.5, 1));
      
      if (walkProgress > 0.8) {
        const t = (walkProgress - 0.8) / 0.2;
        targetRotY.current = THREE.MathUtils.lerp(walkAngle, Math.PI, t);
      }
    } else if (manideekshithAnimation === 'sitting' || manideekshithAnimation === 'typing') {
      // Sitting state (scroll 30%+): seated in front of desk chair
      // Lower body slightly so he sits properly in the chair
      targetPos.set(1.8, heightY - 0.25, -0.3);
      targetRotY.current = Math.PI; // faces screens (away from camera)
    } else if (manideekshithAnimation === 'idle') {
      targetPos.set(1.8, heightY, 0.4);
      targetRotY.current = 0.0;
    } else if (manideekshithAnimation === 'farewell') {
      targetPos.set(1.5, heightY, 1.2);
      targetRotY.current = 0.0;
    }

    // Lerp position
    currentPos.lerp(targetPos, 0.08);
    groupRef.current.position.copy(currentPos);

    // Lerp rotation (handle angle wrap-around smoothly)
    const diff = targetRotY.current - currentRotY.current;
    const shortestDiff = Math.atan2(Math.sin(diff), Math.cos(diff));
    currentRotY.current += shortestDiff * 0.08;
    groupRef.current.rotation.y = currentRotY.current;

    // Apply hand target alignment & typing wiggle
    if (manideekshithAnimation === 'sitting' || manideekshithAnimation === 'typing') {
      const t = state.clock.getElapsedTime();
      const isTyping = manideekshithAnimation === 'typing';
      const wiggleSpeed = isTyping ? 1.0 : 0.0;

      // Right hand typing wiggle
      if (bones.current.rightHand) {
        bones.current.rightHand.rotation.x = 0.2 + Math.sin(t * 30) * 0.05 * wiggleSpeed;
        bones.current.rightHand.rotation.z = Math.cos(t * 25) * 0.05 * wiggleSpeed;
      }
      // Left hand typing wiggle
      if (bones.current.leftHand) {
        bones.current.leftHand.rotation.x = 0.2 + Math.sin(t * 28 + 1) * 0.05 * wiggleSpeed;
        bones.current.leftHand.rotation.z = Math.cos(t * 26) * 0.05 * wiggleSpeed;
      }

      // Calculate keyboard world position based on desk's position
      const scrollT = THREE.MathUtils.clamp(scrollProgress / 0.3, 0, 1);
      const deskX = THREE.MathUtils.lerp(3.0, 2.5, scrollT);
      const keyboardWorldPos = new THREE.Vector3(deskX - 0.7, 0.69, -0.23);

      const manideekshithWorldPos = new THREE.Vector3();
      groupRef.current.getWorldPosition(manideekshithWorldPos);

      const dx = keyboardWorldPos.x - manideekshithWorldPos.x;
      const dy = keyboardWorldPos.y - (manideekshithWorldPos.y + manideekshithTotalHeight * 0.6); // Shoulder height
      const dz = keyboardWorldPos.z - manideekshithWorldPos.z;

      const angleX = Math.atan2(-dy, -dz);
      const angleY = Math.atan2(dx, -dz);

      // Rotate arms to reach typing hand targets exactly
      if (bones.current.leftArm && bones.current.leftForeArm) {
        bones.current.leftArm.rotation.x = THREE.MathUtils.lerp(bones.current.leftArm.rotation.x, angleX + 0.2, 0.1);
        bones.current.leftArm.rotation.y = THREE.MathUtils.lerp(bones.current.leftArm.rotation.y, angleY - 0.2, 0.1);
        bones.current.leftForeArm.rotation.x = THREE.MathUtils.lerp(bones.current.leftForeArm.rotation.x, 1.15, 0.1);
        bones.current.leftForeArm.rotation.y = THREE.MathUtils.lerp(bones.current.leftForeArm.rotation.y, 0.25, 0.1);
        bones.current.leftForeArm.rotation.z = THREE.MathUtils.lerp(bones.current.leftForeArm.rotation.z, 0.15 + Math.sin(t * 15) * 0.02 * wiggleSpeed, 0.1);
      }
      if (bones.current.rightArm && bones.current.rightForeArm) {
        bones.current.rightArm.rotation.x = THREE.MathUtils.lerp(bones.current.rightArm.rotation.x, angleX + 0.2, 0.1);
        bones.current.rightArm.rotation.y = THREE.MathUtils.lerp(bones.current.rightArm.rotation.y, angleY + 0.2, 0.1);
        bones.current.rightForeArm.rotation.x = THREE.MathUtils.lerp(bones.current.rightForeArm.rotation.x, 1.15, 0.1);
        bones.current.rightForeArm.rotation.y = THREE.MathUtils.lerp(bones.current.rightForeArm.rotation.y, -0.25, 0.1);
        bones.current.rightForeArm.rotation.z = THREE.MathUtils.lerp(bones.current.rightForeArm.rotation.z, -0.15 + Math.cos(t * 16) * 0.02 * wiggleSpeed, 0.1);
      }
    }
  });

  return (
    <group ref={groupRef} dispose={null}>
      {/* Cinematic three-point studio lighting setup for character skin renders */}
      {/* Key Light: warm directional portrait light */}
      <directionalLight position={[-1.5, 2.0, 2.0]} intensity={2.0} color="#ffdca8" />
      {/* Fill Light: cool point light simulating keyboard/screen glow */}
      <pointLight position={[1.0, 1.2, 1.5]} intensity={1.5} distance={4} decay={1.2} color="#b9d5ff" />
      {/* Ambient rim glow */}
      <pointLight position={[0, 1.8, -1.0]} intensity={1.0} distance={3} color="#ffe8d1" />
      
      <primitive object={scene} scale={manideekshithScale} position={[0, -manideekshithTotalHeight / 2, 0]} />
    </group>
  );
}

useGLTF.preload('/harry.glb');
useFBX.preload('/Waving.fbx');
useFBX.preload('/Walking.fbx');
useFBX.preload('/Sitting Gun Motion.fbx');
useFBX.preload('/Talking Phone Pacing.fbx');
