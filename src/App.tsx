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
        </Routes>
      </Layout>
    </Router>
  )
}

export default App

