// ========================= SECTION PAGETOP =========================
const OptionPage = () => {
  return (
    <>     
            <aside className="col-md-3">
              <nav className="list-group">
                <a className="list-group-item active" href="#">Account overview</a>
                <a className="list-group-item" href="/orders">My orders</a>
                <a className="list-group-item" href="#">My wishlist</a>
                <a className="list-group-item" href="#">Personal info</a>
                <a className="list-group-item" href="#">Change password</a>
                <a className="list-group-item" href="#">Address book</a>
                <a className="list-group-item text-danger" href="#">Log out</a>
              </nav>
            </aside>          
            
    </>
    );
};

export default OptionPage;