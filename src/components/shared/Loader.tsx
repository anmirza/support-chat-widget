import React from 'react'
import { Discuss } from 'react-loader-spinner'
import Layout from './Layout'
import verifinowLogo from '../../assets/verifinow.png'
import { useAppSelector } from '../../store/hooks'
import type { RootState } from '../../store'

const Loader: React.FC = () => {
  const logoUrl = useAppSelector((state: RootState) => state.idv.brandLogoUrl ?? '')

  return (
    <Layout className="animate-pulse">
      <div className="flex flex-col items-center justify-center space-y-8 py-10">
        <div className="flex items-center flex-col justify-center space-y-4">
          {logoUrl && <img src={logoUrl} alt="Company Logo" className="h-18 w-auto object-contain" />}
          <img src={verifinowLogo} alt="VerifiNow Logo" className="h-10 w-auto object-contain" />
        </div>

        <Discuss visible={true} height="120" width="120" ariaLabel="comment-loading" wrapperClass="comment-wrapper" color="#3b82f6" />

        <p className="text-slate-500 font-medium animate-bounce">Initializing secure verification...</p>
      </div>
    </Layout>
  )
}

export default Loader
