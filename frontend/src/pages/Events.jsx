import{useEffect,useRef,useState}from"react";
import events from"../data/events.js";

function EventCards({items,showCircle=false,onImageClick}){
  const[expanded,setExpanded]=useState({});
  const[hasMore,setHasMore]=useState({});
  const measureRefs=useRef([]);

  useEffect(()=>{
    const measureOverflow=()=>{
      const result={};

      items.forEach((event,i)=>{
        const element=measureRefs.current[i];

        if(!element){
          result[i]=false;
          return;
        }

        const paragraph=element.querySelector("p");
        const lineHeight=paragraph
          ?parseFloat(getComputedStyle(paragraph).lineHeight)
          :24;

        result[i]=element.scrollHeight>lineHeight*3+1;
      });

      setHasMore(result);
    };

    measureOverflow();

    const observer=new ResizeObserver(measureOverflow);

    measureRefs.current.forEach(element=>{
      if(element)observer.observe(element);
    });

    window.addEventListener("resize",measureOverflow);

    return()=>{
      observer.disconnect();
      window.removeEventListener("resize",measureOverflow);
    };
  },[items]);

  if(!items||items.length===0){
    return <p>No upcoming events have been published yet.</p>;
  }

  const toggleExpanded=i=>{
    setExpanded(current=>({...current,[i]:!current[i]}));
  };

  return(
    <div className="card-grid event-card-grid">
      {items.map((event,i)=>{
        const isExpanded=Boolean(expanded[i]);

        return(
          <article className="card event-card" key={`${event.title}-${i}`}>
            {event.image&&(
              <button
                type="button"
                className="event-card__image-button"
                onClick={()=>onImageClick(event.image,event.title)}
                aria-label={`View image for ${event.title}`}
              >
                <img
                  src={event.image}
                  alt={event.title||"Event"}
                  className="event-card__image"
                  loading="lazy"
                />
              </button>
            )}

            <div className="event-card__body">
              {showCircle&&event.circle&&(
                <p className="role">{event.circle}</p>
              )}

              <h3>{event.title}</h3>

              {event.date&&(
                <p className="role event-card__date">{event.date}</p>
              )}

              {event.description&&(
                <div className="event-card__description-wrap">
                  <p className={`event-card__description${isExpanded?" is-expanded":""}`}>
                    {event.description}
                  </p>

                  <div
                    className="event-card__description-measure"
                    ref={element=>measureRefs.current[i]=element}
                    aria-hidden="true"
                  >
                    <p>{event.description}</p>
                  </div>
                </div>
              )}

              {hasMore[i]&&(
                <button
                  type="button"
                  className="event-card__toggle"
                  onClick={()=>toggleExpanded(i)}
                  aria-expanded={isExpanded}
                >
                  {isExpanded?"Show less":"Show more"}
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ImageModal({image,title,onClose}){
  useEffect(()=>{
    if(!image)return;

    const handleKeyDown=event=>{
      if(event.key==="Escape")onClose();
    };

    document.addEventListener("keydown",handleKeyDown);
    document.body.style.overflow="hidden";

    return()=>{
      document.removeEventListener("keydown",handleKeyDown);
      document.body.style.overflow="";
    };
  },[image,onClose]);

  if(!image)return null;

  return(
    <div
      className="event-image-modal"
      role="dialog"
      aria-modal="true"
      aria-label={title?`${title} image`:"Event image"}
      onClick={onClose}
    >
      <button
        type="button"
        className="event-image-modal__close"
        onClick={onClose}
        aria-label="Close image"
      >
        ×
      </button>

      <img
        src={image}
        alt={title||"Event"}
        className="event-image-modal__image"
        onClick={event=>event.stopPropagation()}
      />
    </div>
  );
}

export default function Events(){
  const[selectedImage,setSelectedImage]=useState(null);

  return(
    <>
      <section className="section events-page">
        <div className="container">
          <span className="eyebrow">What's Happening</span>
          <h1>Events</h1>
          <h2>Upcoming Events</h2>

          <EventCards
            items={events.upcomingEvents}
            onImageClick={(image,title)=>setSelectedImage({image,title})}
          />
        </div>
      </section>

      <section className="section section-alt events-page">
        <div className="container">
          <h2>Synod Events</h2>

          <EventCards
            items={events.synodEvents}
            onImageClick={(image,title)=>setSelectedImage({image,title})}
          />
        </div>
      </section>

      <section className="section events-page">
        <div className="container">
          <h2>Circle Events</h2>

          <EventCards
            items={events.circleEvents}
            showCircle
            onImageClick={(image,title)=>setSelectedImage({image,title})}
          />
        </div>
      </section>

      <section className="section section-alt events-page">
        <div className="container">
          <h2>School Events</h2>

          <EventCards
            items={events.schoolEvents}
            onImageClick={(image,title)=>setSelectedImage({image,title})}
          />
        </div>
      </section>

      <ImageModal
        image={selectedImage?.image}
        title={selectedImage?.title}
        onClose={()=>setSelectedImage(null)}
      />
    </>
  );
}
