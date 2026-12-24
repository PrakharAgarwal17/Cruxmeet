import socket from "./websocket"
class PeerService{
    constructor(){
        this.peers=new Map()
        this.pendingCandidate=new Map()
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

            peer.firstNegotiation=true
            peer.addEventListener('negotiationneeded',()=>{
                if(peer.firstNegotiation){
                    return
                }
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
                console.log("ontrack", socketId, event.streams[0])
                const remoteStream = event.streams[0];

                if (onTrack) {
                    onTrack(remoteStream);
                }
            };

            this.peers.set(socketId,peer)
            this.pendingCandidate.set(socketId,[])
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
            peer.firstNegotiation=false
            return offer
        }
    }

    async getAnswer(socketId,offer){
        const peer=this.peers.get(socketId)
        if(!peer){
            return
        }
        else{
            if (peer.signalingState !== "stable" && peer.signalingState !== "have-remote-offer") {
                console.warn("getAnswer skipped, state:", peer.signalingState)
            return
        }

        await peer.setRemoteDescription(new RTCSessionDescription(offer))
            await peer.setRemoteDescription(new RTCSessionDescription(offer))
            const pending = this.pendingCandidate.get(socketId) || []
            for (const candidate of pending) {
                try {
                    await peer.addIceCandidate(new RTCIceCandidate(candidate))
                } catch (err) {
                    console.warn("queued candidate failed", err)
                }
            }
            this.pendingCandidate.set(socketId, [])
            const ans=await peer.createAnswer()
            await peer.setLocalDescription(new RTCSessionDescription(ans))
            peer.firstNegotiation=false
            return ans
        }
    }

    async setRemoteDescription(socketId,ans){
        const peer=this.peers.get(socketId)
        if(!peer) return
        await peer.setRemoteDescription(new RTCSessionDescription(ans))

        const pending= this.pendingCandidate.get(socketId)||[]
        for(const candidate of pending){
            try{
                await peer.addIceCandidate(new RTCIceCandidate(candidate))
            }catch(err){
                console.warn("queued candidate failed", err)
            }
        }
        this.pendingCandidate.set(socketId,[])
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
        if(peer.remoteDescription){
            try{
                await peer.addIceCandidate(new RTCIceCandidate(candidate))
            }catch (err) {
                console.warn("addIceCandidate failed", err)
            }
        }else{
            const pending=this.pendingCandidate.get(socketId)||[]
            pending.push(candidate)
            this.pendingCandidate.set(socketId,pending)
        }
    }

    async replaceVideoTrack(track){
        for(const [,pc] of this.peers){
            const sender=pc.getSenders().find((s)=>s.track?.kind==="video")
                || pc.getTransceivers().find((transceiver)=>transceiver.receiver?.track?.kind==="video")?.sender
            if(sender) await sender.replaceTrack(track)
            else if(track) pc.addTrack(track)
        }
    }

}

export default new PeerService()
