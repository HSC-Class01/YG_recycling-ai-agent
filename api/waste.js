export default async function handler(req,res){
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"GET 요청만 지원합니다."});}
 const apiKey=process.env.DATA_GO_KR_API_KEY;
 if(!apiKey)return res.status(503).json({error:"서버에 DATA_GO_KR_API_KEY 환경변수가 등록되지 않았습니다."});
 const district=String(req.query.district||"").trim();
 if(!district||district.length>40)return res.status(400).json({error:"시·군·구 이름을 올바르게 입력해 주세요."});
 const endpoint=new URL("https://apis.data.go.kr/1741000/household_waste_info/info");
 endpoint.searchParams.set("serviceKey",apiKey);endpoint.searchParams.set("pageNo","1");endpoint.searchParams.set("numOfRows","100");endpoint.searchParams.set("returnType","JSON");endpoint.searchParams.set("cond[SGG_NM::LIKE]",district);
 try{
  const upstream=await fetch(endpoint,{headers:{Accept:"application/json"}}),body=await upstream.text();
  if(!upstream.ok)return res.status(502).json({error:"공공데이터 제공기관 응답 오류",status:upstream.status});
  let data;try{data=JSON.parse(body);}catch{return res.status(502).json({error:"API 응답을 JSON으로 해석하지 못했습니다. 인증키와 응답 형식을 확인해 주세요."});}
  const serialized=JSON.stringify(data);
  if(/SERVICE_KEY_IS_NOT_REGISTERED|SERVICE_ACCESS_DENIED|SERVICE_KEY_IS_NULL|LIMITED_NUMBER_OF_SERVICE_REQUESTS/i.test(serialized))return res.status(502).json({error:"공공데이터 API 인증 또는 이용 한도 오류입니다. 활용 신청과 인증키를 확인해 주세요.",detail:data});
  return res.status(200).json({source:"행정안전부 생활쓰레기배출정보 조회서비스",data});
 }catch(error){return res.status(502).json({error:"공공데이터 서버에 연결하지 못했습니다.",detail:error.message});}
}