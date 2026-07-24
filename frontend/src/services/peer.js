import socket from "./websocket"
class PeerService{
    constructor(){
        this.peers=new Map()
    }

    createPeer(socketId,onTrack){
            const peer=new RTCPeerConnection({
                iceServers:[{
                    urls:[
                        "stun:stun.l.google.com:19302",
                        "stun:global.stun.twilio.com:3478"
                    ]
                }]
            })
            peer.addEventListener('negotiationneeded',()=>{
                this.negotiationNeeded(socketId)
            })

            peer.addEventListener('icecandidate',(event)=>{
                if(event.candidate){
                    socket.emit('ice-candidate',{
                        to:socketId,
                        candidate:event.candidate
                    })
                }
            })

            peer.ontrack = (event) => {
                const remoteStream = event.streams[0];

                if (onTrack) {
                    onTrack(remoteStream);
                }
            };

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
        const senders = peer.getSenders();

        for(const track of localStream.getTracks()) {
            const alreadyAdded = senders.find(
            sender => sender.track?.id === track.id
        );

        if(!alreadyAdded) {
            peer.addTrack(track, localStream);
        }
        }
    }

    async negotiationNeeded(socketId){
        const peer=this.peers.get(socketId)
        if(!peer) return
        const offer=await this.getOffer(socketId)
        socket.emit('peer-negotiation-needed',{
            offer,
            to:socketId})
    }

    async addIceCandidate(socketId,candidate){
        const peer=this.peers.get(socketId)
        if(!peer) return
        await peer.addIceCandidate(new RTCIceCandidate(candidate))
    }

}

export default new PeerService()