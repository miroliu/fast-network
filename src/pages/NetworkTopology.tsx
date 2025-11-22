import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import * as d3 from 'd3'
import './NetworkTopology.css'

interface Node {
  id: string
  label: string
  type: 'router' | 'switch' | 'server' | 'client'
  x?: number
  y?: number
}

interface Link {
  source: string
  target: string
}

export default function NetworkTopology() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [selectedTopology, setSelectedTopology] = useState<'star' | 'bus' | 'ring' | 'mesh'>('star')
  const [nodes, setNodes] = useState<Node[]>([])
  const [links, setLinks] = useState<Link[]>([])

  const topologies = {
    star: {
      name: '星型拓扑',
      description: '所有设备连接到中心节点，易于管理和故障隔离',
      nodes: [
        { id: 'center', label: '中心交换机', type: 'switch' as const },
        { id: 'n1', label: '服务器1', type: 'server' as const },
        { id: 'n2', label: '服务器2', type: 'server' as const },
        { id: 'n3', label: '客户端1', type: 'client' as const },
        { id: 'n4', label: '客户端2', type: 'client' as const },
        { id: 'n5', label: '客户端3', type: 'client' as const }
      ],
      links: [
        { source: 'center', target: 'n1' },
        { source: 'center', target: 'n2' },
        { source: 'center', target: 'n3' },
        { source: 'center', target: 'n4' },
        { source: 'center', target: 'n5' }
      ]
    },
    bus: {
      name: '总线型拓扑',
      description: '所有设备连接到一条共享总线，简单但容易产生冲突',
      nodes: [
        { id: 'n1', label: '服务器', type: 'server' as const },
        { id: 'n2', label: '客户端1', type: 'client' as const },
        { id: 'n3', label: '客户端2', type: 'client' as const },
        { id: 'n4', label: '客户端3', type: 'client' as const },
        { id: 'n5', label: '客户端4', type: 'client' as const }
      ],
      links: [
        { source: 'n1', target: 'n2' },
        { source: 'n2', target: 'n3' },
        { source: 'n3', target: 'n4' },
        { source: 'n4', target: 'n5' }
      ]
    },
    ring: {
      name: '环型拓扑',
      description: '设备形成闭合环路，数据单向传输',
      nodes: [
        { id: 'n1', label: '节点1', type: 'router' as const },
        { id: 'n2', label: '节点2', type: 'router' as const },
        { id: 'n3', label: '节点3', type: 'router' as const },
        { id: 'n4', label: '节点4', type: 'router' as const },
        { id: 'n5', label: '节点5', type: 'router' as const }
      ],
      links: [
        { source: 'n1', target: 'n2' },
        { source: 'n2', target: 'n3' },
        { source: 'n3', target: 'n4' },
        { source: 'n4', target: 'n5' },
        { source: 'n5', target: 'n1' }
      ]
    },
    mesh: {
      name: '网状拓扑',
      description: '设备之间多路径连接，高可靠性和冗余',
      nodes: [
        { id: 'n1', label: '路由器1', type: 'router' as const },
        { id: 'n2', label: '路由器2', type: 'router' as const },
        { id: 'n3', label: '路由器3', type: 'router' as const },
        { id: 'n4', label: '路由器4', type: 'router' as const }
      ],
      links: [
        { source: 'n1', target: 'n2' },
        { source: 'n1', target: 'n3' },
        { source: 'n1', target: 'n4' },
        { source: 'n2', target: 'n3' },
        { source: 'n2', target: 'n4' },
        { source: 'n3', target: 'n4' }
      ]
    }
  }

  useEffect(() => {
    const topology = topologies[selectedTopology]
    setNodes(topology.nodes)
    setLinks(topology.links)
  }, [selectedTopology])

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const width = 800
    const height = 500
    svg.attr('width', width).attr('height', height)

    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))

    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 2)

    const node = svg.append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .call(d3.drag<any, any>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart()
          d.fx = d.x
          d.fy = d.y
        })
        .on('drag', (event, d) => {
          d.fx = event.x
          d.fy = event.y
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0)
          d.fx = null
          d.fy = null
        }))

    const colors: Record<string, string> = {
      router: '#3b82f6',
      switch: '#8b5cf6',
      server: '#10b981',
      client: '#f59e0b'
    }

    node.append('circle')
      .attr('r', 25)
      .attr('fill', (d: any) => colors[d.type] || '#64748b')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)

    node.append('text')
      .text((d: any) => d.label)
      .attr('dy', 40)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', '#1e293b')

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y)

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`)
    })
  }, [nodes, links])

  return (
    <div className="topology-page">
      <div className="page-header">
        <h1>网络拓扑结构</h1>
        <p>了解不同的网络拓扑类型及其特点</p>
      </div>

      <div className="topology-selector">
        {Object.entries(topologies).map(([key, topology]) => (
          <button
            key={key}
            className={`topology-btn ${selectedTopology === key ? 'active' : ''}`}
            onClick={() => setSelectedTopology(key as any)}
          >
            {topology.name}
          </button>
        ))}
      </div>

      <div className="topology-container">
        <div className="topology-visualization">
          <svg ref={svgRef}></svg>
        </div>

        <div className="topology-info">
          <h2>{topologies[selectedTopology].name}</h2>
          <p>{topologies[selectedTopology].description}</p>
          
          <div className="topology-features">
            <h3>特点</h3>
            <ul>
              {selectedTopology === 'star' && (
                <>
                  <li>✓ 易于管理和维护</li>
                  <li>✓ 故障隔离容易</li>
                  <li>✓ 中心节点故障影响全网</li>
                </>
              )}
              {selectedTopology === 'bus' && (
                <>
                  <li>✓ 结构简单，成本低</li>
                  <li>✓ 总线故障影响全网</li>
                  <li>✓ 容易产生数据冲突</li>
                </>
              )}
              {selectedTopology === 'ring' && (
                <>
                  <li>✓ 数据单向传输</li>
                  <li>✓ 任一节点故障影响全网</li>
                  <li>✓ 适合令牌环网络</li>
                </>
              )}
              {selectedTopology === 'mesh' && (
                <>
                  <li>✓ 高可靠性</li>
                  <li>✓ 多路径冗余</li>
                  <li>✓ 成本较高</li>
                </>
              )}
            </ul>
          </div>

          <div className="legend">
            <h3>图例</h3>
            <div className="legend-items">
              <div className="legend-item">
                <div className="legend-color" style={{ background: '#3b82f6' }}></div>
                <span>路由器</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ background: '#8b5cf6' }}></div>
                <span>交换机</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ background: '#10b981' }}></div>
                <span>服务器</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ background: '#f59e0b' }}></div>
                <span>客户端</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

