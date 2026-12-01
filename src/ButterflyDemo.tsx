import Butterfly3D from './Butterfly3D'
import './style.css'

export default function ButterflyDemo() {
  return <div className="butterfly-demo-route" data-simulated="true">
    <div className="butterfly-demo-notice" role="note">Démo interactive — les états et événements de l’agent sont simulés.</div>
    <Butterfly3D />
  </div>
}
