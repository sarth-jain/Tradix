import React from "react";

function Universe() {
  return (
    <div className="container mt-5">
      <div className="row text-center">
        <h1>The Tradix Universe</h1>
        <p>
          Extend your trading and investment experience even further with our
          partner platforms
        </p>
        <div className="col-4 p-3 mt-5">
            <img src="media/images/smallcaseLogo.png" style={{ height: "40px" }} alt="smallcase"></img>
            <p className="text-small text-muted mt-2">Thematic investment platform</p>
        </div>
        <div className="col-4 p-3 mt-5">
            <img src="media/images/streakLogo.png" style={{ height: "40px" }} alt="streak"></img>
            <p className="text-small text-muted mt-2">Algo & strategy platform</p>
        </div>
        <div className="col-4 p-3 mt-5">
            <img src="media/images/sensibullLogo.svg" style={{ height: "40px" }} alt="sensibull"></img>
            <p className="text-small text-muted mt-2">Options Trading platform</p>
        </div>
        <div className="col-4 p-3 mt-5">
            <img src="media/images/tradixFundhouse.png" style={{ height: "40px" }} alt="tradix fundhouse"></img>
            <p className="text-small text-muted mt-2">Asset management</p>
        </div>
        <div className="col-4 p-3 mt-5">
            <img src="media/images/goldenpiLogo.png" style={{ height: "40px" }} alt="goldenpi"></img>
            <p className="text-small text-muted mt-2">Bonds trading platform</p>
        </div>
        <div className="col-4 p-3 mt-5">
            <img src="media/images/dittoLogo.png" style={{ height: "40px" }} alt="ditto"></img>
            <p className="text-small text-muted mt-2">Insurance advisory</p>
        </div>
        <button className='p-2 btn btn-primary fs-5 mb-5' style={{width:"20%", margin: "0 auto"}}>Signup Now</button>
      </div>
    </div>
  );
}

export default Universe;
