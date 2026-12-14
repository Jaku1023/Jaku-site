import{t as e}from"./supabase.CtE0XoIj.js";import{t}from"./blog.C8fVMKg2.js";var n=[{slug:`christmas-alone-and-part-time-job`,title:`クリスマス？そんなものは知らん！`,date:`2026-12-06`,category:`日常`,description:`もうすぐクリスマス！世間は浮かれムードですが、自分は学校とアルバイトで忙しい12月になりそうです。`,tags:[`クリスマス`,`クリぼっち`,`アルバイト`,`学校生活`,`日常`],content:`こんにちは！

気づけばもう12月、あっという間にクリスマスの季節ですね。

街を歩けばイルミネーション、SNSを見ればクリスマスの話題ばかりで、世間はすっかり浮かれムードになってきました。

## クリスマスといえば……？

さて、ここで少し本音を言わせてください。

クリスマスといえば、**カップルやリア充たちが楽しそうに盛り上がる日です！！**

お出かけしたりプレゼントを交換したり……いやあ、本当にうらやましいですね（棒）。

……なんて冗談はさておき、今年の自分の予定はというと、学校とアルバイトでしっかり埋まっています。

**特別な予定は一切なし、見事なクリぼっち確定です。**

街がキラキラしている横で黙々とバイトをしているのは、なかなか切ないものがありますね。

> まあ、予定があるおかげで暇を持て余さずに済む……と前向きに考えることにします。

そう思わないとやっていられません（笑）。

## 年末に向けて

年末に向けて学校の方もバタバタしてきたので、Jakuのサイト開発も学校とバイトを優先しつつ、合間を縫ってマイペースに進めていく予定です。

というわけで、今年のクリスマスは世間の盛り上がりを遠くから眺めつつ、自分は自分のやるべきことを頑張ります。

皆さんはどんなクリスマスを過ごす予定ですか？

それでは、かなり早いですがよいクリスマスを！`},{slug:`resume-development`,title:`開発再開！`,date:`2026-12-03`,category:`学校生活`,description:`テスト期間が終了しました！これからは少しずつJakuのサイトの開発や更新を再開していきます。`,tags:[`学校`,`テスト`,`開発再開`,`日常`],content:`# お久しぶりです！

以前お知らせしていたテスト期間が無事に終了しました！

## テスト期間中のこと

テスト期間中は勉強を優先していたため、Jakuのサイトの開発や更新を一時的に控えていました。

その間、サイトの更新を楽しみにしてくださっていた方にはお待たせしました。

## これからの開発について

これからは少しずつ開発や更新を再開していこうと思います！

まだまだ改善したい部分や追加したい機能がたくさんあります。特にトップページの充実や、既存機能の改善にも取り組んでいきたいです。

もちろん、学校生活との両立も大切にしながら、**自分のペースで**進めていきます。

これからもJakuのサイトをよろしくお願いします！`},{slug:`test-period-2026`,title:`テスト期間に突入します。`,date:`2026-11-05`,category:`学校生活`,description:`テスト期間に入るため、しばらくサイトの更新や開発がゆっくりになるかもしれません。`,tags:[`学校`,`テスト`,`日常`],content:`# テスト期間に突入します。

最近はサイトの開発や更新を続けていますが、そろそろ学校のテスト期間が近づいてきました。

## しばらく更新がゆっくりになります

そのため、これからしばらくの間は勉強を優先することになりそうです。

普段は時間を見つけてサイトの開発を進めていますが、テスト期間中は作業時間を十分に確保できない可能性があります。

その影響で、サイトの更新や新機能の開発が普段より遅くなるかもしれません。

## 開発を完全に止めるわけではありません

もちろん、開発を完全に止めるわけではありません。余裕があるときには少しずつ作業を進めていく予定です。

学生として勉強もしっかり頑張りつつ、**自分のペースでサイト運営も続けていきたい**と思います。

しばらくの間、温かく見守っていただけると嬉しいです！`}],r=document.querySelector(`#likes-status`),i=document.querySelector(`#likes-list`);function a(e){r&&(r.textContent=e)}function o(){i?.replaceChildren()}var s=[...t.map(e=>({...e,likeSlug:e.slug,href:`/blog/${encodeURIComponent(e.slug)}/`,category:e.category||`開発日記`})),...n.map(e=>({...e,likeSlug:`daily-${e.slug}`,href:`/blogs/${encodeURIComponent(e.slug)}/`,category:e.category||`日常`}))],c=new Map(s.map(e=>[e.likeSlug,e])),l=0;async function u(){let t=++l;o(),a(`いいね履歴を読み込んでいます...`);let{data:n,error:r}=await e.auth.getSession();if(t!==l)return;if(r){console.error(r),a(`ログイン状態を確認できませんでした。`);return}let s=n.session?.user;if(!s){a(`いいね履歴を見るにはログインしてください。`);let e=document.createElement(`a`);e.href=`/login`,e.className=`login-link`,e.textContent=`ログインする`,i?.append(e);return}let{data:u,error:d}=await e.from(`likes`).select(`post_slug, created_at`).eq(`user_id`,s.id).order(`created_at`,{ascending:!1});if(t!==l)return;if(d){console.error(d),a(`履歴を取得できませんでした。`);return}let f=[...new Map((u??[]).map(e=>[e.post_slug,e])).values()];if(f.length===0){a(`まだいいねした記事はありません。`);return}let p=0;for(let e of f){let t=c.get(e.post_slug);if(!t)continue;let n=document.createElement(`a`);if(n.href=t.href,n.className=`card`,t.thumbnail){let e=document.createElement(`img`);e.className=`blog-thumbnail`,e.src=t.thumbnail,e.alt=t.thumbnailAlt||t.title,e.loading=`lazy`,e.width=800,e.height=450,n.append(e)}else{let e=document.createElement(`div`);e.className=`blog-thumbnail blog-no-image`;let t=document.createElement(`span`);t.textContent=`Jaku Blog`,e.append(t),n.append(e)}let r=document.createElement(`div`);r.className=`blog-card-content`;let a=document.createElement(`small`);a.textContent=t.category;let o=document.createElement(`h3`);o.textContent=t.title;let s=document.createElement(`p`);s.textContent=t.description||``;let l=document.createElement(`small`);if(l.textContent=t.date,r.append(a,o,s,l),t.tags?.length>0){let e=document.createElement(`div`);e.className=`blog-tags`;for(let n of t.tags){let t=document.createElement(`span`);t.textContent=`#${n}`,e.append(t)}r.append(e)}n.append(r),i?.append(n),p++}a(p>0?`${p}件の記事にいいねしています。`:`表示できる記事がありません。`)}u(),e.auth.onAuthStateChange(e=>{(e===`SIGNED_IN`||e===`SIGNED_OUT`)&&u()});