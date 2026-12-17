import re, sys, datetime
from playwright.sync_api import sync_playwright, expect
B="http://localhost:3000"
out=[]
def ok(m): out.append("PASS "+m); print("PASS",m)
def shot(p,n): p.screenshot(path=f"/tmp/qa/{n}.png", full_page=False)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx=br.new_context(viewport={"width":375,"height":812}, device_scale_factor=1)
    p=ctx.new_page()
    errs=[]; p.on("pageerror", lambda e: errs.append(str(e)))
    p.goto(B+"/en"); shot(p,"m-home")
    # Planner bar: date next Saturday, Sparks, 32 guests
    p.get_by_role("button", name="Next Saturday").click()
    p.get_by_label("City or ZIP").fill("Sparks")
    p.get_by_label("Guests").fill("32")
    sat=p.get_by_label("Event date").first.input_value(); ok(f"date set {sat} weekday={datetime.date.fromisoformat(sat).weekday()}")
    p.get_by_role("button", name="Show My Options").click()
    p.wait_for_url("**/en/plan")
    # step 0 type
    p.wait_for_timeout(500); shot(p,"m-plan0"); p.get_by_role("radio", name="Birthday").click(); p.get_by_role("button", name="Continue", exact=True).click()
    p.get_by_label("Start time").fill("12:00"); p.get_by_label("End time").fill("18:00"); p.get_by_role("button", name="Continue", exact=True).click()
    expect(p.get_by_label("City")).to_have_value("Sparks"); p.get_by_role("button", name="Continue", exact=True).click()
    expect(p.get_by_label("Guests")).to_have_value("32"); p.get_by_role("button", name="Continue", exact=True).click()
    p.get_by_role("radio", name="Outdoor").click(); p.get_by_role("button", name="Continue", exact=True).click()
    p.get_by_role("radio", name="Grass").click(); p.get_by_role("button", name="Continue", exact=True).click()
    # equipment: package rect -> 450
    p.get_by_role("radio", name="Rectangular").click()
    total=p.locator("aside").get_by_text(re.compile(r"^\$\d")).first
    expect(p.locator("aside")).to_contain_text("$450"); ok("package $450")
    p.get_by_role("radio", name="Round (+$16)").click()
    expect(p.locator("aside")).to_contain_text("$466"); ok("round swap $466")
    p.get_by_text("32 seats for 32 guests").first.wait_for(); ok("32 seats for 32 guests")
    p.locator("li", has_text="13×13 Circus Bounce House").get_by_role("button", name=re.compile("Add")).click()
    expect(p.locator("aside")).to_contain_text("$586"); ok("Circus total $586")
    shot(p,"m-plan-equip")
    # Switch to Spanish + refresh
    p.get_by_role("button", name="Español").first.click()
    p.wait_for_url("**/es/plan"); p.reload()
    expect(p.locator("aside")).to_contain_text("586"); ok("ES after refresh keeps $586")
    expect(p.get_by_text("32 asientos para 32 invitados").first).to_be_visible(); ok("ES 32 seats kept")
    p.get_by_role("button", name="Revisar", exact=True).click()
    expect(p.locator("form")).to_contain_text(datetime.date.fromisoformat(sat).strftime("%Y")); ok("date kept in review")
    shot(p,"m-review-es")
    p.get_by_role("button", name="Continuar", exact=True).click()
    # contact validation
    p.get_by_role("button", name="Solicitar disponibilidad").click()
    expect(p.get_by_text("Corrige los campos marcados.")).to_be_visible(); ok("contact validation shows errors")
    p.get_by_label("Nombre").fill("Prueba Demo"); p.get_by_label("Teléfono").fill("775-555-0142")
    p.get_by_label("Dirección del evento").fill("123 Demo St, Sparks NV")
    p.locator("#f-ack").check()
    p.get_by_role("button", name="Solicitar disponibilidad").click()
    expect(p.get_by_text("No se envió ningún mensaje")).to_be_visible(); ok("demo submit message")
    p.get_by_role("link", name="Verla en la demo del dueño").click()
    p.wait_for_url("**/demo/owner?req=*")
    expect(p.get_by_text("Prueba Demo").first).to_be_visible(); ok("owner sees request")
    expect(p.get_by_text("$586").first).to_be_visible()
    # checklist
    p.get_by_role("tab", name="Checklist").click()
    def ck(r): return p.locator(f'[data-testid="check-{r}"]').inner_text()
    vals={r:ck(r) for r in ["table-60round","table-6ft","chair-plastic","tent-20x20","string-lights","heater-propane","bh-circus"]}
    print(vals); assert vals=={"table-60round":"4","table-6ft":"0","chair-plastic":"32","tent-20x20":"1","string-lights":"1","heater-propane":"1","bh-circus":"1"}; ok("checklist 4 round / 0 rect / 32 chairs / tent / lights / heater / Circus")
    shot(p,"m-checklist")
    # Requests: hold -> confirm requires deposit
    p.get_by_role("tab", name="Requests").click()
    p.get_by_role("button", name="Place hold", exact=True).click(); expect(p.get_by_text("Status updated to Hold")).to_be_visible(); ok("hold placed")
    p.get_by_role("button", name="Confirm booking").click(); expect(p.get_by_text("Record the simulated deposit")).to_be_visible(); ok("confirm blocked without deposit")
    p.get_by_label("Simulated deposit received").check()
    p.get_by_role("button", name="Confirm booking").click(); expect(p.get_by_text("Status updated to Confirmed")).to_be_visible(); ok("confirmed after deposit + recheck")
    confirmed_url=p.url
    p.get_by_role("button", name=re.compile("create one more overlapping")).click()
    expect(p.get_by_text("Sample — overlap test").first).to_be_visible()
    p.get_by_role("button", name="Place hold", exact=True).click()
    expect(p.get_by_text("Not enough units")).to_be_visible(); expect(p.get_by_text(re.compile("Alternatives: White resin chairs"))).to_be_visible(); ok("overlapping chair blocked with resin alternative")
    shot(p,"m-blocked")
    p.goto(confirmed_url); p.get_by_role("button", name="Cancel", exact=True).click(); expect(p.get_by_text("Status updated to Canceled")).to_be_visible()
    p.locator("li button", has_text="Sample — overlap test").first.click()
    p.get_by_role("button", name="Place hold", exact=True).click(); expect(p.get_by_text("Status updated to Hold")).to_be_visible(); ok("after cancel, stock returns and overlap hold succeeds")
    # search + empty state
    p.goto(B+"/es/rentals?q=sillas"); expect(p.get_by_text("Silla blanca de plástico").first).to_be_visible(); ok("search sillas")
    for q,name in [("brincolines","Circus"),("carpas","Carpa comercial"),("mesas","Mesa redonda")]:
        p.goto(B+f"/es/rentals?q={q}"); expect(p.get_by_text(re.compile(name)).first).to_be_visible(); ok("search "+q)
    p.goto(B+"/en/rentals?q=zzzz"); expect(p.get_by_text("No rentals match that.")).to_be_visible(); ok("empty state"); shot(p,"m-empty")
    # filters preserved on back
    p.goto(B+"/en/rentals?cat=water-slides"); p.get_by_role("link", name="15 ft Dolphin Water Slide").first.click(); p.wait_for_url("**/rentals/dolphin-15"); p.go_back(); p.wait_for_url("**cat=water-slides"); expect(p.get_by_text("3 rentals")).to_be_visible(); ok("filters preserved on back")
    # contact validation
    p.goto(B+"/en/contact"); p.get_by_role("button", name="Send").click(); expect(p.get_by_text("Please fix the highlighted fields.")).to_be_visible()
    p.get_by_label("Name").fill("Test"); p.get_by_role("radio", name="Email").click(); p.get_by_label(re.compile("^Email")).fill("bad"); p.get_by_label("Message").fill("Hi"); p.get_by_role("button", name="Send").click()
    expect(p.get_by_text("Enter a valid email.")).to_be_visible(); expect(p.get_by_label("Message")).to_have_value("Hi"); ok("contact validation keeps data")
    p.get_by_label(re.compile("^Email")).fill("a@b.co"); p.get_by_role("button", name="Send").click(); expect(p.get_by_text("Preview saved on this device. No message was sent or date reserved.").first).to_be_visible(); ok("contact demo saved msg")
    # past date
    p.goto(B+"/en/plan"); p.get_by_role("button", name=re.compile("Date & time")).click(); p.get_by_label("Event date").fill("2020-01-04"); p.get_by_role("button", name="Continue", exact=True).click(); expect(p.get_by_text("Choose today or a future date.")).to_be_visible(); ok("past date rejected")
    # direct links
    for path in ["/en/packages","/es/gallery","/en/faq","/es/rental-policy","/en/my-event","/en/rentals/gzm-20x20-package","/demo/owner"]:
        r=p.goto(B+path); assert r.status==200,(path,r.status); ok("direct "+path)
    print("PAGE ERRORS:",errs)
    br.close()
