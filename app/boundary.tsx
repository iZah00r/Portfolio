import {Component,type ReactNode} from 'react'

export class Boundary extends Component<{fail:(reason:string)=>void,children:ReactNode}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.fail('Scene failed to load')}
  render(){return this.state.failed?null:this.props.children}
}
