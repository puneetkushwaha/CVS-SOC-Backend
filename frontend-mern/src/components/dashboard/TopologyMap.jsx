import { useEffect, useRef, useState, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { useSocket } from '../../hooks/useSocket';

export function TopologyMap({ events = [] }) {
  const containerRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Transform events into Nodes and Links
  const graphData = useMemo(() => {
    const nodes = new Map();
    const links = [];

    // Always include a 'Central SOC Node'
    nodes.set('SOC_GATEWAY', { id: 'SOC_GATEWAY', name: 'SOC GATEWAY', type: 'INTERNAL', val: 15 });

    (events || []).slice(0, 50).forEach(event => {
      const src = event.src_ip || 'Unknown';
      const dst = event.dst_ip || 'SOC_GATEWAY';

      if (!nodes.has(src)) {
        nodes.set(src, { 
          id: src, 
          name: src, 
          type: event.severity === 'CRITICAL' ? 'ATTACKER' : 'EXTERNAL',
          val: 8 
        });
      }

      if (!nodes.has(dst)) {
        nodes.set(dst, { id: dst, name: dst, type: 'INTERNAL', val: 10 });
      }

      links.push({
        source: src,
        target: dst,
        value: 2,
        color: event.severity === 'CRITICAL' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(79, 70, 229, 0.3)'
      });
    });

    return {
      nodes: Array.from(nodes.values()),
      links: links
    };
  }, [events]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div ref={containerRef} className="w-full h-[500px] relative overflow-hidden">
      <div className="absolute top-4 left-4 z-20 flex gap-4 pointer-events-none">
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Internal</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">Malicious</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">External</span>
         </div>
      </div>

      <ForceGraph2D
        graphData={graphData}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="transparent"
        nodeLabel="name"
        nodeColor={node => {
          if (node.type === 'ATTACKER') return '#ef4444';
          if (node.type === 'INTERNAL') return '#10b981';
          return '#6366f1';
        }}
        nodeRelSize={node => node.val || 5}
        linkColor={link => link.color}
        linkDirectionalArrowLength={3}
        linkDirectionalArrowRelPos={1}
        linkCurvature={0.25}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={d => d.value * 0.001}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = node.name;
          const fontSize = 12/globalScale;
          ctx.font = `${fontSize}px Inter`;
          const textWidth = ctx.measureText(label).width;
          const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2); 

          ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
          ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, ...bckgDimensions);

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = node.type === 'ATTACKER' ? '#ef4444' : '#ffffff80';
          ctx.fillText(label, node.x, node.y + (node.val || 5) + 5);

          // Draw Node Circle
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.val || 5, 0, 2 * Math.PI, false);
          ctx.fillStyle = node.type === 'ATTACKER' ? '#ef4444' : node.type === 'INTERNAL' ? '#10b981' : '#6366f1';
          ctx.fill();
          
          if (node.type === 'ATTACKER') {
            ctx.strokeStyle = '#ef444450';
            ctx.lineWidth = 2/globalScale;
            ctx.beginPath();
            ctx.arc(node.x, node.y, (node.val || 5) + 4, 0, 2 * Math.PI, false);
            ctx.stroke();
          }
        }}
      />
    </div>
  );
}
