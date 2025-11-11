
import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, RoundedBox, Text, Environment } from '@react-three/drei';
import * as THREE from 'three';

function ResponsiveCamera({isMobile}){
  const { camera, gl } = useThree();
  useEffect(()=>{
    camera.position.set(isMobile? 0 : 0, isMobile? 6 : 8, isMobile? 8 : 12);
    camera.fov = isMobile ? 55 : 40;
    camera.updateProjectionMatrix();
    gl.setPixelRatio(isMobile ? Math.min(window.devicePixelRatio, 1.2) : Math.min(window.devicePixelRatio, 2));
    gl.shadowMap.enabled = !isMobile;
  },[isMobile,camera,gl]);
  return null;
}

function Dice({position, id}){
  const ref = useRef();
  useEffect(()=>{
    if(ref.current){
      ref.current.rotation.set(Math.random()*2, Math.random()*2, Math.random()*2);
      ref.current.position.y = 0.6;
    }
  },[]);
  const [rolling, setRolling] = useState(false);
  useFrame((state, delta)=>{
    if(!ref.current) return;
    if(rolling){
      ref.current.rotation.x += delta * 12;
      ref.current.rotation.y += delta * 9;
      ref.current.position.y = 0.6 + Math.abs(Math.sin(state.clock.elapsedTime*6))*0.12;
    } else {
      ref.current.rotation.x *= 0.995;
      ref.current.rotation.y *= 0.995;
      ref.current.rotation.z *= 0.995;
      ref.current.position.y += (0.6 - ref.current.position.y) * 0.1;
    }
  });

  useEffect(()=>{
    window.__dice__ = window.__dice__ || [];
    window.__dice__.push({ id, setRolling });
  },[id]);

  return (
    <group position={position}>
      <RoundedBox ref={ref} args={[1,1,1]} radius={0.08} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial metalness={0.1} roughness={0.5} color={'#ffffff'} />
      </RoundedBox>
    </group>
  );
}

function Table(){
  return (
    <group rotation={[-Math.PI/2,0,0]} position={[0,-0.6,0]}>
      <mesh receiveShadow>
        <boxGeometry args={[14, 10, 0.6]} />
        <meshStandardMaterial color={'#050505'} roughness={0.8} metalness={0.1} />
      </mesh>

      <group position={[0,0.31,0]}>
        <mesh position={[-3,0,0]}>
          <boxGeometry args={[4,1,0.02]} />
          <meshStandardMaterial color={'#ffffff'} />
        </mesh>
        <mesh position={[3,0,0]}>
          <boxGeometry args={[4,1,0.02]} />
          <meshStandardMaterial color={'#000000'} />
        </mesh>
        <Text position={[-3,0.06,0.015]} fontSize={0.6} color={'#000000'} anchorX="center" anchorY="middle">TÀI</Text>
        <Text position={[3,0.06,0.015]} fontSize={0.6} color={'#ffffff'} anchorX="center" anchorY="middle">XỈU</Text>
      </group>
    </group>
  );
}

function Chips({bets}){
  const tai = bets.filter(b=>b.side==='tai').reduce((s,b)=>s+b.amount,0);
  const xiu = bets.filter(b=>b.side==='xiu').reduce((s,b)=>s+b.amount,0);
  const taiCount = Math.min(8, Math.floor(tai/50));
  const xiuCount = Math.min(8, Math.floor(xiu/50));

  return (
    <group>
      {[...Array(taiCount)].map((_,i)=> (
        <mesh key={'t'+i} position={[-3, 0.12 + i*0.02, -0.1 + (i%2)*0.05]}>
          <cylinderGeometry args={[0.18,0.18,0.06, 32]} />
          <meshStandardMaterial color={'#ffffff'} metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {[...Array(xiuCount)].map((_,i)=> (
        <mesh key={'x'+i} position={[3, 0.12 + i*0.02, -0.1 + (i%2)*0.05]}>
          <cylinderGeometry args={[0.18,0.18,0.06, 32]} />
          <meshStandardMaterial color={'#000000'} metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

export default function App(){
  const [isMobile, setIsMobile] = useState(false);
  const [bets, setBets] = useState([]);
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(()=>{
    const onResize = ()=> setIsMobile(window.innerWidth < 800);
    onResize();
    window.addEventListener('resize', onResize);
    return ()=>window.removeEventListener('resize', onResize);
  },[]);

  const startRoll = ()=>{
    setRolling(true);
    setResult(null);
    if(window.__dice__){
      window.__dice__.forEach(o=> o.setRolling(true));
    }
    setTimeout(()=>{
      const d1 = Math.floor(Math.random()*6)+1;
      const d2 = Math.floor(Math.random()*6)+1;
      const d3 = Math.floor(Math.random()*6)+1;
      const sum = d1+d2+d3;
      const outcome = (sum>=11 && sum<=17)?'TÀI':'XỈU';
      setResult({d:[d1,d2,d3], sum, outcome});
      if(window.__dice__) window.__dice__.forEach(o=> o.setRolling(false));
      setRolling(false);
    }, 3000);
  };

  return (
    <div style={{minHeight:'100vh', background:'#050505', color:'#fff', padding:16}}>
      <div style={{maxWidth:1200, margin:'0 auto', display:'flex', gap:24, flexWrap:'wrap'}}>
        <div style={{flex:1, background:'#000', borderRadius:8, padding:12}}>
          <div style={{height:480}}>
            <Canvas shadows dpr={[1, isMobile?1.2:2]} camera={{ position: [0, 8, 12], fov: 45 }}>
              <ambientLight intensity={0.6} />
              <directionalLight castShadow position={[5,10,5]} intensity={1} />
              <Suspense fallback={null}>
                <ResponsiveCamera isMobile={isMobile} />
                <Table />
                <Dice id={1} position={[-1.2,0.6,0]} />
                <Dice id={2} position={[0,0.6,0]} />
                <Dice id={3} position={[1.2,0.6,0]} />
                <Chips bets={bets} />
                <Environment preset="city" />
                <OrbitControls enablePan={false} enableZoom={true} maxPolarAngle={Math.PI/2.1} />
              </Suspense>
            </Canvas>
          </div>

          <div style={{marginTop:12, display:'flex', gap:8}}>
            <button onClick={startRoll} disabled={rolling} style={{padding:'8px 16px', background:'#fff', color:'#000', borderRadius:6}}>Roll</button>
            <button onClick={()=>setBets([...bets, {user:'you', side:'tai', amount:50}])} style={{padding:'8px 12px', background:'#222', color:'#fff', borderRadius:6}}>Bet Tài 50</button>
            <button onClick={()=>setBets([...bets, {user:'you', side:'xiu', amount:50}])} style={{padding:'8px 12px', background:'#222', color:'#fff', borderRadius:6}}>Bet Xỉu 50</button>
            <button onClick={()=>setBets([])} style={{padding:'8px 12px', background:'#b59f3b', color:'#000', borderRadius:6}}>Clear Bets</button>
          </div>

          <div style={{marginTop:12, color:'#bbb', fontSize:14}}>
            {result ? (<div>Result: {result.d.join(' - ')} = {result.sum} → <strong>{result.outcome}</strong></div>)
            : (<div>Ready. Kết quả sẽ hiển thị sau khi roll.</div>)}
          </div>
        </div>

        <aside style={{width:320, background:'#111', padding:12, borderRadius:8}}>
          <h3 style={{margin:0, marginBottom:8}}>TaiXiuVNmophong — Control</h3>
          <div style={{color:'#bbb', fontSize:14}}>Device: <strong>{isMobile? 'Mobile' : 'Desktop'}</strong></div>
          <div style={{marginTop:8, color:'#bbb'}}>Bets count: <strong>{bets.length}</strong></div>
          <div style={{marginTop:12, color:'#bbb', fontSize:13}}>History (client demo):</div>
          <div style={{marginTop:8, color:'#999', fontSize:13}}>(Click Roll to generate a result — history saving can be added.)</div>
        </aside>
      </div>

      <footer style={{textAlign:'center', marginTop:20, color:'#666', fontSize:12}}>Demo 3D — TaiXiuVNmophong — Tiền ảo, dùng cho nghiên cứu.</footer>
    </div>
  );
}
