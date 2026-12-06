import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import OSIModel from './pages/OSIModel'
import TCPIP from './pages/TCPIP'
import NetworkTopology from './pages/NetworkTopology'
import PacketFlow from './pages/PacketFlow'
import Protocols from './pages/Protocols'
import SubnetMask from './pages/SubnetMask'
import NetworkDevices from './pages/NetworkDevices'
import MplsVpn from './pages/MplsVpn'
import MplsBasics from './pages/MplsBasics'
import NetworkTech from './pages/NetworkTech'
import FiberDevices from './pages/FiberDevices'
import FiberCables from './pages/FiberCables'
import RoutingSwitch from './pages/RoutingSwitch'
import WlanInfrastructure from './pages/WlanInfrastructure'
import NetworkTools from './pages/NetworkTools'
import VendorCommands from './pages/VendorCommands'
import SdnIntro from './pages/SdnIntro'
import DynamicRouting from './pages/DynamicRouting'
import DHCP from './pages/DHCP'
import AAA from './pages/AAA'
import VLAN from './pages/VLAN'
import STP from './pages/STP'

// 学习路径总览
import Learn from './pages/Learn'

// 动画实验课
import Encapsulation from './pages/lab/Encapsulation'
import IpBinary from './pages/lab/IpBinary'
import SubnetCalc from './pages/lab/SubnetCalc'
import Arp from './pages/lab/Arp'
import Dns from './pages/lab/Dns'
import TcpHandshake from './pages/lab/TcpHandshake'
import Ospf from './pages/lab/Ospf'
import RoutingTable from './pages/lab/RoutingTable'
import Nat from './pages/lab/Nat'
import SwitchLearning from './pages/lab/SwitchLearning'
import Automation from './pages/lab/Automation'
import Vpc from './pages/lab/Vpc'
import Sdwan from './pages/lab/Sdwan'
import Bgp from './pages/lab/Bgp'
import VlanTrunk from './pages/lab/VlanTrunk'
import Kb from './pages/Kb'
import './pages/Kb.css'

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/learn" element={<Learn />} />

          {/* 原有知识页 */}
          <Route path="/osi-model" element={<OSIModel />} />
          <Route path="/tcp-ip" element={<TCPIP />} />
          <Route path="/topology" element={<NetworkTopology />} />
          <Route path="/packet-flow" element={<PacketFlow />} />
          <Route path="/protocols" element={<Protocols />} />
          <Route path="/subnet-mask" element={<SubnetMask />} />
          <Route path="/dhcp" element={<DHCP />} />
          <Route path="/network-devices" element={<NetworkDevices />} />
          <Route path="/mpls-vpn" element={<MplsVpn />} />
          <Route path="/mpls-basics" element={<MplsBasics />} />
          <Route path="/fiber-devices" element={<FiberDevices />} />
          <Route path="/fiber-cables" element={<FiberCables />} />
          <Route path="/network-tech" element={<NetworkTech />} />
          <Route path="/routing-switch" element={<RoutingSwitch />} />
          <Route path="/wlan" element={<WlanInfrastructure />} />
          <Route path="/network-tools" element={<NetworkTools />} />
          <Route path="/vendor-commands" element={<VendorCommands />} />
          <Route path="/sdn-intro" element={<SdnIntro />} />
          <Route path="/dynamic-routing" element={<DynamicRouting />} />
          <Route path="/aaa" element={<AAA />} />
          <Route path="/vlan" element={<VLAN />} />
          <Route path="/stp" element={<STP />} />

          {/* 动画实验课 */}
          <Route path="/lab/encapsulation" element={<Encapsulation />} />
          <Route path="/lab/ip-binary" element={<IpBinary />} />
          <Route path="/lab/subnet-calc" element={<SubnetCalc />} />
          <Route path="/lab/arp" element={<Arp />} />
          <Route path="/lab/dns" element={<Dns />} />
          <Route path="/lab/switch-learning" element={<SwitchLearning />} />
          <Route path="/lab/routing-table" element={<RoutingTable />} />
          <Route path="/lab/nat" element={<Nat />} />
          <Route path="/lab/tcp-handshake" element={<TcpHandshake />} />
          <Route path="/lab/ospf" element={<Ospf />} />
          <Route path="/lab/bgp" element={<Bgp />} />
          <Route path="/lab/automation" element={<Automation />} />
          <Route path="/lab/vpc" element={<Vpc />} />
          <Route path="/lab/sdwan" element={<Sdwan />} />
          <Route path="/lab/vlan-trunk" element={<VlanTrunk />} />

          {/* 知识页（数据驱动） */}
          <Route path="/lab/:slug" element={<Kb />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
