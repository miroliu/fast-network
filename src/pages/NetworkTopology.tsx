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
  const [dataPackets, setDataPackets] = useState<Array<{id: number, progress: number, linkIndex: number, stage: 'encapsulating' | 'transmitting' | 'decapsulating', linkIndices?: number[]}>>([])
  const [isAnimating, setIsAnimating] = useState(false)
  const [encapsulationStage, setEncapsulationStage] = useState<number>(0) // 0-4: 应用层到物理层
  const [showEncapsulation, setShowEncapsulation] = useState(false)
  const [decapsulationStage, setDecapsulationStage] = useState<number>(0) // 0-4: 物理层到应用层
  const [showDecapsulation, setShowDecapsulation] = useState(false)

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
        { id: 'bus', label: '总线', type: 'switch' as const },
        { id: 'n1', label: '服务器', type: 'server' as const },
        { id: 'n2', label: '客户端1', type: 'client' as const },
        { id: 'n3', label: '客户端2', type: 'client' as const },
        { id: 'n4', label: '客户端3', type: 'client' as const },
        { id: 'n5', label: '客户端4', type: 'client' as const }
      ],
      links: [
        { source: 'bus', target: 'n1' },
        { source: 'bus', target: 'n2' },
        { source: 'bus', target: 'n3' },
        { source: 'bus', target: 'n4' },
        { source: 'bus', target: 'n5' }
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
    setDataPackets([])
    setIsAnimating(false)
    setShowEncapsulation(false)
    setShowDecapsulation(false)
    setEncapsulationStage(0)
    setDecapsulationStage(0)
  }, [selectedTopology])

  const getPathLinkIndices = (startId: string, endId: string, linksList: Link[]) => {
    const adj = new Map<string, string[]>()
    linksList.forEach(link => {
      adj.set(link.source, [...(adj.get(link.source) ?? []), link.target])
      adj.set(link.target, [...(adj.get(link.target) ?? []), link.source])
    })

    const queue = [startId]
    const prev = new Map<string, string | null>([[startId, null]])

    while (queue.length > 0) {
      const current = queue.shift() as string
      if (current === endId) break
      for (const next of adj.get(current) ?? []) {
        if (!prev.has(next)) {
          prev.set(next, current)
          queue.push(next)
        }
      }
    }

    if (!prev.has(endId)) return []
    const pathNodes: string[] = []
    let node: string | null = endId
    while (node) {
      pathNodes.push(node)
      node = prev.get(node) ?? null
    }
    pathNodes.reverse()

    const linkIndices: number[] = []
    for (let i = 0; i < pathNodes.length - 1; i++) {
      const from = pathNodes[i]
      const to = pathNodes[i + 1]
      const index = linksList.findIndex(link =>
        (link.source === from && link.target === to) ||
        (link.source === to && link.target === from)
      )
      if (index !== -1) {
        linkIndices.push(index)
      }
    }
    return linkIndices
  }

  const startDataFlow = () => {
    setIsAnimating(true)
    setShowEncapsulation(true)
    setEncapsulationStage(0)
    
    // 第一步：数据封装过程（从应用层到物理层）
    const encapsulationSteps = [
      { name: '应用层', delay: 0 },
      { name: '传输层', delay: 800 },
      { name: '网络层', delay: 1600 },
      { name: '数据链路层', delay: 2400 },
      { name: '物理层', delay: 3200 }
    ]

    encapsulationSteps.forEach((step, index) => {
      setTimeout(() => {
        setEncapsulationStage(index + 1)
        if (index === encapsulationSteps.length - 1) {
          // 封装完成，开始传输
          setTimeout(() => {
            setShowEncapsulation(false)
            const topology = topologies[selectedTopology]
            const currentLinks = topology.links
            const packetId = Date.now()
            
            // 对于总线型拓扑，选择源节点和目标节点，通过总线传输
            let linkIndices: number[] = []
            if (selectedTopology === 'bus') {
              // 选择一个非总线节点作为源，另一个非总线节点作为目标
              const nonBusNodes = topology.nodes.filter(n => n.id !== 'bus')
              if (nonBusNodes.length >= 2) {
                const sourceNode = nonBusNodes[0]
                const targetNode = nonBusNodes[1]
                // 找到从源->总线和总线->目标的链路索引
                const sourceToBusIndex = currentLinks.findIndex(l => 
                  (l.source === sourceNode.id && l.target === 'bus') || 
                  (l.target === sourceNode.id && l.source === 'bus')
                )
                const busToTargetIndex = currentLinks.findIndex(l => 
                  (l.source === 'bus' && l.target === targetNode.id) || 
                  (l.target === 'bus' && l.source === targetNode.id)
                )
                if (sourceToBusIndex !== -1 && busToTargetIndex !== -1) {
                  linkIndices = [sourceToBusIndex, busToTargetIndex]
                }
              }
            } else {
              const sourceNode =
                topology.nodes.find(n => n.type === 'client') ??
                topology.nodes.find(n => n.type === 'router' || n.type === 'server') ??
                topology.nodes[0]

              const targetNode =
                [...topology.nodes]
                  .reverse()
                  .find(n => n.id !== sourceNode?.id && (n.type === 'server' || n.type === 'client' || n.type === 'router')) ??
                topology.nodes[topology.nodes.length - 1]

              if (sourceNode && targetNode) {
                linkIndices = getPathLinkIndices(sourceNode.id, targetNode.id, currentLinks)
              }
            }
            
            // 如果没有找到合适的链路，使用所有链路
            if (linkIndices.length === 0) {
              linkIndices = currentLinks.map((_, index) => index)
            }
            
            setDataPackets([{ id: packetId, progress: 0, linkIndex: 0, stage: 'transmitting' as const, linkIndices }])
            
            const interval = setInterval(() => {
              setDataPackets((prev) => {
                return prev.map((p) => {
                  const effectiveLinks = p.linkIndices || linkIndices
                  const newProgress = p.progress + 2
                  if (newProgress >= 100 && p.linkIndex < effectiveLinks.length - 1) {
                    return { ...p, progress: 0, linkIndex: p.linkIndex + 1, stage: 'transmitting' as const }
                  }
                  return { ...p, progress: Math.min(newProgress, 100), stage: p.stage }
                }).filter((p) => {
                  const effectiveLinks = p.linkIndices || linkIndices
                  // 如果到达最后一个节点，开始解封装
                  if (p.progress >= 100 && p.linkIndex >= effectiveLinks.length - 1 && p.stage === 'transmitting') {
                    // 开始解封装过程
                    setDataPackets((prev) => prev.map(pp => 
                      pp.id === p.id ? { ...pp, stage: 'decapsulating' } : pp
                    ))
                    setShowDecapsulation(true)
                    setDecapsulationStage(5)
                    
                    // 解封装动画（从物理层到应用层）
                    const decapsulationSteps = [
                      { name: '物理层', delay: 0 },
                      { name: '数据链路层', delay: 500 },
                      { name: '网络层', delay: 1000 },
                      { name: '传输层', delay: 1500 },
                      { name: '应用层', delay: 2000 }
                    ]
                    
                    decapsulationSteps.forEach((step, index) => {
                      setTimeout(() => {
                        setDecapsulationStage(4 - index)
                        if (index === decapsulationSteps.length - 1) {
                          setTimeout(() => {
                            setDataPackets((prev) => prev.filter(pp => pp.id !== p.id))
                            setShowDecapsulation(false)
                            setDecapsulationStage(0)
                            setIsAnimating(false)
                          }, 500)
                        }
                      }, step.delay)
                    })
                    return true // 保留用于解封装
                  }
                  return true
                })
              })
            }, 30)

            setTimeout(() => {
              clearInterval(interval)
              setIsAnimating(false)
              setDataPackets([])
              setShowEncapsulation(false)
              setEncapsulationStage(0)
            }, 8000)
          }, 500)
        }
      }, step.delay)
    })
  }

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const containerWidth = svgRef.current.parentElement?.clientWidth ?? 800
    const width = Math.min(900, containerWidth)
    const height = 500
    svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')

    // 为总线型拓扑设置特殊布局
    const isBusTopology = selectedTopology === 'bus'
    const busNode = isBusTopology ? nodes.find(n => n.id === 'bus') : null
    
    // 如果是总线型拓扑，固定总线节点在中心
    if (isBusTopology && busNode) {
      ;(busNode as any).x = width / 2
      ;(busNode as any).y = height / 2
      ;(busNode as any).fx = width / 2
      ;(busNode as any).fy = height / 2
    }
    
    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(isBusTopology ? 80 : 100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))

    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', (_d: any, i: number) => {
        const activePacket = dataPackets.find((p) => {
          const effectiveLinks = p.linkIndices || []
          const actualLinkIndex = effectiveLinks[p.linkIndex]
          return actualLinkIndex === i
        })
        return activePacket ? '#3b82f6' : '#94a3b8'
      })
      .attr('stroke-width', (_d: any, i: number) => {
        const activePacket = dataPackets.find((p) => {
          const effectiveLinks = p.linkIndices || []
          const actualLinkIndex = effectiveLinks[p.linkIndex]
          return actualLinkIndex === i
        })
        return activePacket ? 4 : 2
      })
      .attr('opacity', (_d: any, i: number) => {
        const activePacket = dataPackets.find((p) => {
          const effectiveLinks = p.linkIndices || []
          const actualLinkIndex = effectiveLinks[p.linkIndex]
          return actualLinkIndex === i
        })
        return activePacket ? 1 : 0.6
      })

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

    // 添加数据包组
    const packetGroup = svg.append('g').attr('class', 'packets')

    const updatePackets = () => {
      const packets = packetGroup.selectAll('circle.packet')
        .data(dataPackets, (d: any) => d.id)

      packets.enter()
        .append('circle')
        .attr('class', 'packet')
        .attr('r', 8)
        .attr('fill', '#3b82f6')
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)

      packets.exit().remove()
    }

    updatePackets()

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y)

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`)

      // 更新数据包位置
      packetGroup.selectAll('circle.packet')
        .attr('cx', (d: any) => {
          const effectiveLinks = d.linkIndices || links.map((_, i) => i)
          if (d.linkIndex >= effectiveLinks.length) return 0
          const actualLinkIndex = effectiveLinks[d.linkIndex]
          if (actualLinkIndex >= links.length) return 0
          const linkData = links[actualLinkIndex] as any
          const sourceNode = nodes.find(n => n.id === linkData.source) as any
          const targetNode = nodes.find(n => n.id === linkData.target) as any
          if (!sourceNode || !targetNode) return 0
          return sourceNode.x + (targetNode.x - sourceNode.x) * (d.progress / 100)
        })
        .attr('cy', (d: any) => {
          const effectiveLinks = d.linkIndices || links.map((_, i) => i)
          if (d.linkIndex >= effectiveLinks.length) return 0
          const actualLinkIndex = effectiveLinks[d.linkIndex]
          if (actualLinkIndex >= links.length) return 0
          const linkData = links[actualLinkIndex] as any
          const sourceNode = nodes.find(n => n.id === linkData.source) as any
          const targetNode = nodes.find(n => n.id === linkData.target) as any
          if (!sourceNode || !targetNode) return 0
          return sourceNode.y + (targetNode.y - sourceNode.y) * (d.progress / 100)
        })
    })

    // 当数据包更新时重新渲染
    const packetUpdateInterval = setInterval(() => {
      updatePackets()
    }, 50)

    return () => {
      clearInterval(packetUpdateInterval)
      simulation.stop()
    }
  }, [nodes, links, dataPackets])

  return (
    <div className="topology-page">
      <div className="page-header">
        <h1>网络拓扑结构</h1>
        <p>了解不同的网络拓扑类型及其特点</p>
      </div>

      <div className="topology-controls">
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
        <button 
          onClick={startDataFlow} 
          disabled={isAnimating}
          className="flow-demo-btn"
        >
          {isAnimating ? '数据流动中...' : '演示数据流动'}
        </button>
      </div>

      <div className="topology-container">
        <div className="topology-visualization">
          <svg ref={svgRef}></svg>
        </div>

        <div className="topology-info">
          <h2>{topologies[selectedTopology].name}</h2>
          <p>{topologies[selectedTopology].description}</p>
          
          {/* 数据封装过程显示 */}
          {showEncapsulation && (
            <motion.div 
              className="encapsulation-process"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h3>数据封装过程</h3>
              <div className="encapsulation-layers">
                {['应用层', '传输层', '网络层', '数据链路层', '物理层'].map((layer, index) => (
                  <motion.div
                    key={index}
                    className={`encapsulation-layer ${encapsulationStage > index ? 'active' : ''}`}
                    initial={{ opacity: 0.5 }}
                    animate={{ 
                      opacity: encapsulationStage > index ? 1 : 0.5,
                      scale: encapsulationStage === index + 1 ? 1.05 : 1
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="layer-indicator">
                      {encapsulationStage > index ? '✓' : index + 1}
                    </div>
                    <div className="layer-name">{layer}</div>
                    {encapsulationStage > index && (
                      <motion.div
                        className="layer-header"
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 0.5 }}
                      >
                        添加头部
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {showDecapsulation && (
            <motion.div 
              className="encapsulation-process"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h3>数据解封装过程</h3>
              <div className="encapsulation-layers">
                {['物理层', '数据链路层', '网络层', '传输层', '应用层'].map((layer, index) => (
                  <motion.div
                    key={index}
                    className={`encapsulation-layer decapsulating ${decapsulationStage <= index ? 'active' : ''}`}
                    initial={{ opacity: 1 }}
                    animate={{ 
                      opacity: decapsulationStage <= index ? 0.5 : 1,
                      scale: decapsulationStage === index ? 1.05 : 1
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="layer-indicator">
                      {decapsulationStage <= index ? '✓' : '移除'}
                    </div>
                    <div className="layer-name">{layer}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
          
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

