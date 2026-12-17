import React from "react";

function Team() {
  return (
    <div className="container">
      <div className="row p-5 border-top mt-3">
        <h1 className="text-center ">People</h1>
      </div>

      <div className="row p-5 text-muted" style={{ lineHeight:"1.8", fontSize:"1.2em"}}>
        <div className="col-6 p-5 text-center">
          <div
            style={{
              width: "220px",
              height: "220px",
              borderRadius: "100%",
              backgroundColor: "#387ED1",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "4rem",
              fontWeight: "600",
              margin: "0 auto",
            }}
            aria-label="Sarth Jain"
          >
            SJ
          </div>
          <h4 className="mt-3">Sarth Jain</h4>
          <h6>Founder & CEO</h6>
        </div>
        <div className=" mt-5 col-6">
          <p>
            Sarth bootstrapped and built Tradix to overcome the hurdles modern
            retail investors and active intraday traders face daily. Today,
            Tradix is pushing forward the next generation of fintech architecture
            in the Indian broking industry.
          </p>{" "}
          <p>
            With an engineering-first philosophy, Tradix emphasizes ultra-low latency,
            transparent flat-fee pricing, and accessible automated investment tools.
          </p>{" "}
          <p>
            {" "}
            Passionate about financial markets, software engineering, and community building. <p>Connect on <a href="#">Homepage</a> / <a href="#">TradingQnA</a> / <a href="#">LinkedIn</a>
            </p>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Team;
