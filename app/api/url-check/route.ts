import { NextResponse } from "next/server";
import { inspectUrl } from "../../../lib/free-review";
export async function POST(request:Request){try{const length=Number(request.headers.get("content-length"));if(length>4096)return NextResponse.json({error:"Request too large"},{status:413});const body=await request.json();return NextResponse.json(inspectUrl(body.url),{headers:{"Cache-Control":"no-store"}})}catch{return NextResponse.json({error:"Enter a valid HTTPS URL without embedded credentials."},{status:400})}}
