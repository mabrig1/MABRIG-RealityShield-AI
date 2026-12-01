import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { inspectMedia, inspectUrl, freeReview, ownerAllowed, MAX_MEDIA_BYTES, MAX_CLOUD_BYTES } from "../../../lib/free-review";
import type { RealityAnalysis } from "../../../lib/types";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const json=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(request:Request){
  try {
    const length=Number(request.headers.get("content-length"));
    if(Number.isFinite(length)&&length>MAX_MEDIA_BYTES+65536)return json({error:"Upload must be at most 3 MB."},413);
    const form=await request.formData();
    const entry=form.get("media"),url=form.get("url");
    const media=entry instanceof File&&entry.size>0?entry:null;
    const mediaUrl=typeof url==="string"&&url.trim()?url.trim():null;
    if(Boolean(media)===Boolean(mediaUrl))return json({error:"Provide exactly one file or URL."},400);
    if(media&&media.size>MAX_MEDIA_BYTES)return json({error:"Upload must be at most 3 MB."},413);
    const result:RealityAnalysis={id:"RS-"+randomUUID().slice(0,8).toUpperCase(),verdict:"inconclusive",realityScore:null,manipulationRisk:null,aiGeneratedRisk:null,deepfakeRisk:null,sourceModel:null,provenance:{status:"unknown",summary:"Cryptographic provenance has not been verified."},provider:"local-preflight",signals:[],recommendation:"Verify the original source and independently confirm identity or payment requests before acting.",caveat:"Neither metadata, a file hash nor general-purpose AI vision proves authenticity. This app is not a validated deepfake detector."};
    if(mediaUrl){
      try{const check=inspectUrl(mediaUrl);result.signals.push({label:"URL syntax",score:null,level:"info",detail:check.hostname+". "+check.scope});for(const flag of check.flags)result.signals.push({label:"URL caution",score:null,level:"info",detail:flag});}catch{return json({error:"Enter a valid HTTPS URL without embedded credentials."},400)}
      return json(result);
    }
    const bytes=Buffer.from(await media!.arrayBuffer());
    const e=inspectMedia(bytes);result.sha256=e.sha256;
    result.signals.push({label:"File identity",score:null,level:"info",detail:e.bytes+" bytes; SHA-256 recorded."},{label:"Recognized image header",score:null,level:"info",detail:e.mime||"No supported image header recognized; audio/video are fingerprint-only."},{label:"Metadata markers",score:null,level:"info",detail:"EXIF marker "+(e.exifMarker?"observed":"not observed")+". C2PA/JUMBF byte marker "+(e.provenanceMarker?"observed":"not observed")+". Markers are not cryptographic proof."});
    if(e.dimensions)result.signals.push({label:"PNG header dimensions",score:null,level:"info",detail:e.dimensions});
    const requested=form.get("cloud")==="yes";
    if(!requested){result.signals.push({label:"AI review",score:null,level:"info",detail:"Not requested. No external AI call was made."});return json(result)}
    if(!ownerAllowed(form.get("ownerToken"),process.env.REALITYSHIELD_REVIEW_TOKEN)||!process.env.OPENROUTER_API_KEY){result.signals.push({label:"AI review",score:null,level:"info",detail:"Owner-authorized free vision is not available. Local evidence only."});return json(result)}
    if(!e.mime||bytes.length>MAX_CLOUD_BYTES){result.signals.push({label:"AI review",score:null,level:"info",detail:"Cloud review requires a JPEG, PNG or WebP image up to 2 MB; local evidence retained."});return json(result)}
    try{const review=await freeReview(bytes,process.env.OPENROUTER_API_KEY);
      if(review.ok){result.provider="openrouter-free";result.signals.push({label:"Free visual review",score:null,level:"info",detail:review.text},{label:"Review model",score:null,level:"info",detail:review.model});}
      else result.signals.push({label:"AI review",score:null,level:"info",detail:review.reason});
    }catch{result.signals.push({label:"AI review",score:null,level:"info",detail:"Free provider timed out or was unavailable. No retry or paid fallback."});}
    return json(result);
  }catch{return json({error:"Could not process this request. Use a smaller supported file or HTTPS URL."},400)}
}
