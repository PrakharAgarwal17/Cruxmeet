class PeerService{
    constructor(){
        this.peers=new Map()
    }

    createPeer(socketId){
            const peer=new RTCPeerConnection({
                iceServers:[{
                    urls:[
                        "stun:stun.l.google.com:19302",
                        "stun:global.stun.twilio.com:3478"
                    ]
                }]
            })
            this.peers.set(socketId,peer)
            return peer
    }

    async getOffer(socketId){
        const peer=this.peers.get(socketId)
        if(!peer){
            return 
        }
        else{
            const offer=await peer.createOffer()
            await peer.setLocalDescription(new RTCSessionDescription(offer))
            return offer
        }
    }

    async getAnswer(socketId,offer){
        const peer=this.peers.get(socketId)
        if(!peer){
            return
        }
        else{
            await peer.setRemoteDescription(new RTCSessionDescription(offer))
            const ans=await peer.createAnswer()
            await peer.setLocalDescription(new RTCSessionDescription(ans))
            return ans
        }
    }

    async setRemoteDescription(socketId,ans){
        const peer=this.peers.get(socketId)
        if(!peer) return
        await peer.setRemoteDescription(new RTCSessionDescription(ans))
    }

    async sendStream(socketId,localStream){ 
        const peer=this.peers.get(socketId)
        if(!peer) return
        for(const track of localStream.getTracks()){
            peer.addTrack(track,localStream)
        }
    }

    async negotiationNeeded(socketId){
        const peer=this.peers.get(socketId)
        if(!peer) return
        const offer=await this.getOffer(socketId)
        return {offer,socketId}
    }

}

export default new PeerService()